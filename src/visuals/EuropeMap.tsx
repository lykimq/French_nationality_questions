import React from "react";
import { View } from "react-native";
import { Circle, G, Path, Text as SvgText } from "react-native-svg";
import { useTheme } from "../shared/contexts/ThemeContext";
import { useAccent } from "../theme/AccentContext";
import { EUROPE_MAP } from "./geo/europe";
import EuropeTimeline from "./EuropeTimeline";
import MapCanvas, { MAP_LABEL_SIZE } from "./MapCanvas";
import type { FigureProps } from "./types";

const BORDER_WIDTH = 0.3;
const MEMBER_ALPHA = "99";
const TIMELINE_BLOCK: Record<string, string> = { founders: "cee" };

const FOUNDER_IDS = ["FRA", "DEU", "ITA", "BEL", "NLD", "LUX"];

const NAMES: Record<string, string> = {
    FRA: "France",
    DEU: "Allemagne",
    ITA: "Italie",
    BEL: "Belgique",
    NLD: "Pays-Bas",
    LUX: "Luxembourg",
    GBR: "Royaume-Uni",
    IRL: "Irlande",
    DNK: "Danemark",
};

/** A map of Europe with the founders, the members or the 1973 and 2020 changes highlighted, above the matching steps. */
const EuropeMap: React.FC<FigureProps> = ({ focus, expand }) => {
    const { theme } = useTheme();
    const { tint } = useAccent();
    const on = (key: string) => focus.includes(key);

    type Country = (typeof EUROPE_MAP.countries)[number];
    const fillOf = (country: Country) => {
        if (country.id === "GBR" && on("brexit")) return theme.colors.error;
        if (country.founder && on("founders")) return tint;
        if (country.joined1973 && on("enlargement1973")) return tint;
        if (country.member && on("members")) return tint + MEMBER_ALPHA;
        return theme.colors.card;
    };
    const groups: [string, (c: Country) => boolean][] = [
        ["founders", (c) => c.founder],
        ["enlargement1973", (c) => c.joined1973],
        ["members", (c) => c.member && !c.founder && !c.joined1973],
        ["others", (c) => !c.member],
    ];
    const named = (id: string) =>
        (id === "GBR" && (on("brexit") || on("enlargement1973"))) ||
        (id === "IRL" || id === "DNK" ? on("enlargement1973") : false) ||
        (FOUNDER_IDS.includes(id) && on("founders"));

    return (
        <View style={{ gap: 8 }}>
            <MapCanvas width={EUROPE_MAP.width} height={EUROPE_MAP.height}>
                {groups.map(([key, belongs]) => (
                    <G
                        key={key}
                        testID={
                            key === "founders"
                                ? "figure-block-founders"
                                : undefined
                        }
                    >
                        {EUROPE_MAP.countries.filter(belongs).map((country) => (
                            <Path
                                key={country.id}
                                d={country.d}
                                fill={fillOf(country)}
                                stroke={theme.colors.textMuted}
                                strokeWidth={BORDER_WIDTH}
                            />
                        ))}
                    </G>
                ))}
                <G>
                    {Object.entries(EUROPE_MAP.markers).map(([id, m]) => (
                        <Circle
                            key={id}
                            cx={m.x}
                            cy={m.y}
                            r={2}
                            fill={on("members") ? tint : theme.colors.textMuted}
                        />
                    ))}
                    {Object.entries(EUROPE_MAP.labels)
                        .filter(([id]) => named(id))
                        .map(([id, p]) => (
                            <SvgText
                                key={id}
                                x={p.x}
                                y={p.y}
                                fontSize={MAP_LABEL_SIZE}
                                fontWeight="bold"
                                textAnchor="middle"
                                fill={theme.colors.text}
                            >
                                {NAMES[id]}
                            </SvgText>
                        ))}
                </G>
            </MapCanvas>
            <EuropeTimeline
                focus={focus.map((key) => TIMELINE_BLOCK[key] ?? key)}
                expand={expand}
            />
        </View>
    );
};

export default EuropeMap;
