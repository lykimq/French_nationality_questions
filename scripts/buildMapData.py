"""Builds src/visuals/geo from Natural Earth (public domain) geojson files.

Usage: python3 -I scripts/buildMapData.py <dir with the countries, admin-1 and rivers 10m files>."""

import json
import math
import sys
from collections import defaultdict
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "visuals" / "geo"
EARTH_RADIUS_KM = 6371.0
GRID = 0.2  # border vertices are snapped to this many map units so shared borders match

OVERSEAS_DEPARTMENTS = {"Guadeloupe", "Guyane française", "La Réunion", "Martinique", "Mayotte"}

# Drawing positions in (lon, lat). They place labels and markers; no map fact is stated here.
FRANCE_WINDOW = (-5.6, 10.0, 41.0, 51.4)
FRANCE_NEIGHBORS = {
    "ESP": "Espagne", "ITA": "Italie", "CHE": "Suisse", "DEU": "Allemagne",
    "LUX": "Luxembourg", "BEL": "Belgique", "GBR": "Royaume-Uni", "AND": "Andorre",
    "MCO": "Monaco",
}
FRANCE_LABELS = {  # country label position
    "ESP": (-3.2, 41.9), "ITA": (9.0, 44.2), "CHE": (8.2, 46.7), "DEU": (9.2, 49.6),
    "BEL": (4.4, 50.7), "GBR": (-3.8, 50.9), "LUX": (6.1, 49.65),
}
SEAS = {
    "manche": ("la Manche", (-1.6, 50.15)),
    "merDuNord": ("mer du Nord", (2.6, 51.35)),
    "atlantique": ("océan Atlantique", (-3.6, 45.6)),
    "mediterranee": ("mer Méditerranée", (5.2, 42.2)),
}
MOUNTAINS = {
    "alpes": ("les Alpes", [(6.1, 46.2), (6.9, 45.5), (7.0, 44.4)], (7.5, 45.5)),
    "pyrenees": ("les Pyrénées", [(-1.5, 43.2), (0.7, 42.8), (3.0, 42.45)], (0.4, 42.45)),
    "massifCentral": ("Massif central", [(2.3, 45.7), (3.3, 45.2), (3.7, 44.3)], (2.4, 44.8)),
    "jura": ("Jura", [(6.0, 47.0), (5.6, 46.2)], (5.4, 46.55)),
    "vosges": ("Vosges", [(7.0, 48.5), (6.9, 47.9)], (6.25, 48.2)),
}
RIVERS = {  # id: (label, Natural Earth names, label position)
    "loire": ("la Loire", ["Loire"], (0.9, 47.75)),
    "seine": ("la Seine", ["Seine"], (0.2, 49.05)),
    "garonne": ("la Garonne", ["Garonne"], (-0.6, 43.85)),
    "rhone": ("le Rhône", ["Rhône"], (5.6, 44.9)),
    "rhin": ("le Rhin", ["Rhin", "Rhine"], (8.5, 48.0)),
}
CITIES = {
    "paris": ("Paris", (2.35, 48.85)), "lyon": ("Lyon", (4.84, 45.76)),
    "lille": ("Lille", (3.06, 50.63)), "marseille": ("Marseille", (5.37, 43.30)),
    "toulouse": ("Toulouse", (1.44, 43.60)), "bordeaux": ("Bordeaux", (-0.58, 44.84)),
    "nantes": ("Nantes", (-1.55, 47.22)), "nice": ("Nice", (7.27, 43.70)),
    "strasbourg": ("Strasbourg", (7.75, 48.58)),
    "rouen": ("Rouen", (1.10, 49.44)), "rennes": ("Rennes", (-1.68, 48.11)),
    "orleans": ("Orléans", (1.91, 47.90)), "dijon": ("Dijon", (5.04, 47.32)),
    "ajaccio": ("Ajaccio", (8.74, 41.92)),
}

EUROPE_WINDOW = (-11.0, 35.0, 34.0, 66.0)
FOUNDERS = {"FRA", "DEU", "ITA", "BEL", "NLD", "LUX"}
JOINED_1973 = {"GBR", "IRL", "DNK"}
EU_MEMBERS = {
    "AUT", "BEL", "BGR", "HRV", "CYP", "CYN", "CZE", "DNK", "EST", "FIN", "FRA", "DEU", "GRC",
    "HUN", "IRL", "ITA", "LVA", "LTU", "LUX", "MLT", "NLD", "POL", "PRT", "ROU", "SVK", "SVN",
    "ESP", "SWE",
}
EUROPE_LABELS = {"FRA": (2.5, 46.6), "GBR": (-2.5, 53.5), "IRL": (-8.0, 53.3), "DNK": (9.4, 56.1),
                 "DEU": (10.3, 51.1), "ITA": (12.4, 42.9), "BEL": (4.6, 50.5), "NLD": (5.5, 52.3),
                 "LUX": (6.1, 49.8)}
EUROPE_MARKERS = {"MLT": (14.4, 35.9), "LUX": (6.13, 49.8)}  # states too small to see as shapes

WORLD_WINDOW = (-180.0, 180.0, -62.0, 82.0)
TERRITORIES = {  # id: (label, lon, lat, status)
    "guadeloupe": ("Guadeloupe", -61.55, 16.25, "dr"), "martinique": ("Martinique", -61.0, 14.65, "dr"),
    "guyane": ("Guyane", -53.0, 4.0, "dr"), "mayotte": ("Mayotte", 45.15, -12.8, "dr"),
    "reunion": ("La Réunion", 55.5, -21.1, "dr"),
    "saintMartin": ("Saint-Martin", -63.05, 18.08, "special"),
    "saintBarthelemy": ("Saint-Barthélemy", -62.85, 17.9, "special"),
    "saintPierre": ("Saint-Pierre-et-Miquelon", -56.3, 46.9, "special"),
    "nouvelleCaledonie": ("Nouvelle-Calédonie", 165.5, -21.3, "special"),
    "polynesie": ("Polynésie française", -149.4, -17.7, "special"),
    "wallis": ("Wallis-et-Futuna", -177.9, -13.9, "special"),
    "taaf": ("Terres australes", 69.5, -49.3, "special"),
}
ANTILLES_WINDOW = (-64.2, -60.3, 14.0, 18.6)


def lambert(lon0, lat0, lat1, lat2):
    """Lambert conformal conic with two standard parallels; returns km."""
    r1, r2, f0, l0 = map(math.radians, (lat1, lat2, lat0, lon0))
    n = math.log(math.cos(r1) / math.cos(r2)) / math.log(
        math.tan(math.pi / 4 + r2 / 2) / math.tan(math.pi / 4 + r1 / 2))
    big_f = math.cos(r1) * math.tan(math.pi / 4 + r1 / 2) ** n / n
    rho0 = big_f / math.tan(math.pi / 4 + f0 / 2) ** n

    def project(lon, lat):
        rho = big_f / math.tan(math.pi / 4 + math.radians(lat) / 2) ** n
        theta = n * (math.radians(lon) - l0)
        return (EARTH_RADIUS_KM * rho * math.sin(theta),
                -EARTH_RADIUS_KM * (rho0 - rho * math.cos(theta)))
    return project


def equirectangular(mid_lat=0.0):
    k = math.cos(math.radians(mid_lat))
    return lambda lon, lat: (lon * k, -lat)


class View:
    """A projection scaled so the window is `width` map units wide."""

    def __init__(self, project, window, width):
        lon0, lon1, lat0, lat1 = window
        edge = [project(lon0 + (lon1 - lon0) * i / 20, lat) for i in range(21) for lat in (lat0, lat1)]
        edge += [project(lon, lat0 + (lat1 - lat0) * i / 20) for i in range(21) for lon in (lon0, lon1)]
        self.min_x = min(p[0] for p in edge)
        self.min_y = min(p[1] for p in edge)
        self.scale = width / (max(p[0] for p in edge) - self.min_x)
        self.width = width
        self.height = round((max(p[1] for p in edge) - self.min_y) * self.scale, 1)
        self.project = project
        self.window = window

    def xy(self, lon, lat):
        x, y = self.project(lon, lat)
        return ((x - self.min_x) * self.scale, (y - self.min_y) * self.scale)

    def inside(self, lon, lat):
        lon0, lon1, lat0, lat1 = self.window
        return lon0 <= lon <= lon1 and lat0 <= lat <= lat1


def simplify(points, tol):
    """Douglas-Peucker; keeps the first and last point."""
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = points[a], points[b]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy)
        far, far_d = -1, tol
        for i in range(a + 1, b):
            px, py = points[i]
            d = math.hypot(px - ax, py - ay) if norm == 0 else abs(dy * (px - ax) - dx * (py - ay)) / norm
            if d > far_d:
                far, far_d = i, d
        if far >= 0:
            keep[far] = True
            stack += [(a, far), (far, b)]
    return [p for p, k in zip(points, keep) if k]


def fmt(v):
    text = f"{v:.1f}"
    return text[:-2] if text.endswith(".0") else text


def path_d(points, closed=False):
    body = "M" + "L".join(f"{fmt(x)} {fmt(y)}" for x, y in points)
    return body + ("Z" if closed else "")


def polygons(geometry):
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    return geometry["coordinates"]


def lines(geometry):
    return [geometry["coordinates"]] if geometry["type"] == "LineString" else geometry["coordinates"]


def country_path(feature, view, tol):
    """One path of the rings that touch the window; rings far outside are dropped."""
    parts = []
    for polygon in polygons(feature["geometry"]):
        for ring in polygon:
            if not any(view.inside(lon, lat) for lon, lat in ring):
                continue
            pts = simplify([view.xy(lon, lat) for lon, lat in ring], tol)
            if len(pts) >= 4:
                parts.append(path_d(pts, closed=True))
    return "".join(parts)


def river_path(features, names, view, tol):
    parts = []
    for feature in features:
        if feature["properties"]["name"] not in names:
            continue
        for line in lines(feature["geometry"]):
            run = []
            for position in line + [None]:
                if position is not None and view.inside(*position[:2]):
                    run.append(view.xy(*position[:2]))
                    continue
                if len(run) >= 2:
                    parts.append(path_d(simplify(run, tol)))
                run = []
    return "".join(parts)


def snap(point):
    return (round(point[0] / GRID) * GRID, round(point[1] / GRID) * GRID)


def chains(edges):
    """Joins edges (pairs of snapped points) into polylines."""
    adjacent = defaultdict(set)
    for a, b in edges:
        adjacent[a].add(b)
        adjacent[b].add(a)
    seen = set()
    result = []

    def walk(start, first):
        run = [start, first]
        seen.add(frozenset((start, first)))
        while True:
            options = [n for n in adjacent[run[-1]] if frozenset((run[-1], n)) not in seen]
            if len(adjacent[run[-1]]) != 2 or not options:
                return run
            seen.add(frozenset((run[-1], options[0])))
            run.append(options[0])

    for node in [n for n in adjacent if len(adjacent[n]) != 2] + list(adjacent):
        for nxt in adjacent[node]:
            if frozenset((node, nxt)) not in seen:
                result.append(walk(node, nxt))
    return result


def department_edges(departments, view):
    """Outline edges (one department side) and region border edges (two regions)."""
    regions = defaultdict(set)
    sides = defaultdict(int)
    for feature in departments:
        region = feature["properties"]["region"]
        for polygon in polygons(feature["geometry"]):
            for ring in polygon:
                pts = [snap(view.xy(lon, lat)) for lon, lat in ring]
                for a, b in zip(pts, pts[1:]):
                    if a != b:
                        regions[frozenset((a, b))].add(region)
                        sides[frozenset((a, b))] += 1
    outline = [tuple(e) for e, n in sides.items() if n == 1]
    borders = [tuple(e) for e, r in regions.items() if len(r) > 1]
    return outline, borders


def ts_literal(value):
    return json.dumps(value, ensure_ascii=False, indent=4)


def write_module(name, comment, constants):
    body = "\n\n".join(
        f"export const {key} = {ts_literal(value)} as const;" for key, value in constants.items()
    )
    (OUT_DIR / name).write_text(f"// {comment}\n// Generated by scripts/buildMapData.py from Natural Earth (public domain). Do not edit.\n\n{body}\n",
                                encoding="utf-8")


def point(view, lon, lat):
    x, y = view.xy(lon, lat)
    return {"x": round(x, 1), "y": round(y, 1)}


def build_france(countries, departments, rivers):
    view = View(lambert(3.0, 46.5, 44.0, 49.0), FRANCE_WINDOW, 300)
    metro = [d for d in departments if d["properties"]["name"] not in OVERSEAS_DEPARTMENTS]
    outline_edges, border_edges = department_edges(metro, view)
    land = [
        {"id": a3, "name": FRANCE_NEIGHBORS[a3], "d": country_path(f, view, 0.5),
         "label": point(view, *FRANCE_LABELS[a3]) if a3 in FRANCE_LABELS else None,
         "marker": point(view, *_centroid(f)) if a3 in ("AND", "MCO") else None}
        for f in countries if (a3 := f["properties"]["ADM0_A3"]) in FRANCE_NEIGHBORS
    ]
    outline_chains = chains(outline_edges)
    closed = [c for c in outline_chains if c[0] == c[-1]]
    open_chains = [c for c in outline_chains if c[0] != c[-1]]
    print(f"outline: {len(closed)} closed loops, {len(open_chains)} open chains")
    outline = "".join(path_d(simplify(c, 0.35), closed=True) for c in closed)
    open_outline = "".join(path_d(simplify(c, 0.35)) for c in open_chains)
    france_land = "".join(country_path(f, view, 0.35) for f in metro)
    borders = "".join(path_d(simplify(c, 0.35)) for c in chains(border_edges))
    return {
        "FRANCE_MAP": {
            "width": view.width, "height": view.height,
            "countries": land,
            "land": france_land,
            "outline": outline,
            "openOutline": open_outline,
            "regionBorders": borders,
            "rivers": {
                key: {"name": name, "d": river_path(rivers, names, view, 0.4), "label": point(view, *pos)}
                for key, (name, names, pos) in RIVERS.items()
            },
            "seas": {k: {"name": n, **point(view, *p)} for k, (n, p) in SEAS.items()},
            "mountains": {
                k: {"name": n, "d": path_d([view.xy(*p) for p in pts]), "label": point(view, *lab)}
                for k, (n, pts, lab) in MOUNTAINS.items()
            },
            "cities": {k: {"name": n, **point(view, *p)} for k, (n, p) in CITIES.items()},
        }
    }


def _centroid(feature):
    pts = [p for polygon in polygons(feature["geometry"]) for ring in polygon for p in ring]
    return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))


def build_europe(countries):
    view = View(lambert(12.0, 52.0, 35.0, 65.0), EUROPE_WINDOW, 300)
    out = []
    for f in countries:
        a3 = f["properties"]["ADM0_A3"]
        d = country_path(f, view, 0.5)
        if not d:
            continue
        out.append({"id": a3, "name": f["properties"]["NAME"], "d": d,
                    "founder": a3 in FOUNDERS, "joined1973": a3 in JOINED_1973,
                    "member": a3 in EU_MEMBERS})
    return {
        "EUROPE_MAP": {
            "width": view.width, "height": view.height, "countries": out,
            "markers": {k: point(view, *p) for k, p in EUROPE_MARKERS.items() if k in EU_MEMBERS},
            "labels": {k: point(view, *p) for k, p in EUROPE_LABELS.items()},
        }
    }


def build_world(countries):
    view = View(equirectangular(), WORLD_WINDOW, 360)
    land = "".join(country_path(f, view, 0.3) for f in countries
                   if f["properties"]["ADM0_A3"] != "ATA")
    inset = View(equirectangular(16.0), ANTILLES_WINDOW, 200)
    islands = "".join(country_path(f, inset, 0.25) for f in countries)
    return {
        "WORLD_MAP": {
            "width": view.width, "height": view.height, "land": land,
            "territories": {k: {"name": n, "status": s, **point(view, lo, la)}
                            for k, (n, lo, la, s) in TERRITORIES.items()},
            "france": point(view, 2.5, 46.6),
        },
        "ANTILLES_MAP": {
            "width": inset.width, "height": inset.height, "land": islands,
            "islands": {k: {"name": n, "status": s, **point(inset, lo, la)}
                        for k, (n, lo, la, s) in TERRITORIES.items()
                        if inset.inside(lo, la)},
        },
    }


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: python3 -I scripts/buildMapData.py <natural-earth-dir>")
    data_dir = Path(sys.argv[1])
    load = lambda name: json.loads((data_dir / name).read_text(encoding="utf-8"))["features"]
    countries = load("ne_10m_admin_0_countries.geojson")
    departments = [f for f in load("ne_10m_admin_1_states_provinces.geojson")
                   if f["properties"]["admin"] == "France"]
    rivers = load("ne_10m_rivers_lake_centerlines.geojson")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    note = "Map data for the figure of {}."
    write_module("france.ts", note.format("France"), build_france(countries, departments, rivers))
    write_module("europe.ts", note.format("Europe"), build_europe(countries))
    write_module("world.ts", note.format("the overseas territories"), build_world(countries))
    for path in sorted(OUT_DIR.glob("*.ts")):
        print(f"{path.name}: {path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
