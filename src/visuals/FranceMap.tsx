import React from "react";
import { View } from "react-native";
import { Circle, G, Path, Text as SvgText } from "react-native-svg";
import { useTheme } from "../shared/contexts/ThemeContext";
import { useAccent } from "../theme/AccentContext";
import { FRANCE_MAP } from "./geo/france";
import FranceGeography from "./FranceGeography";
import MapCanvas, { MAP_LABEL_SIZE } from "./MapCanvas";
import type { FigureProps } from "./types";

const BORDER_WIDTH = 0.4;
const RIVER_WIDTH = 1.1;
const FOCUS_RIVER_WIDTH = 2.2;
const MOUNTAIN_WIDTH = 6;

/** Cities drawn for each question: the nine biggest, or the thirteen prefectures. */
const BIG_CITIES = [
    "paris",
    "lyon",
    "lille",
    "marseille",
    "toulouse",
    "bordeaux",
    "nantes",
    "nice",
    "strasbourg",
];
const PREFECTURES = [
    "lille",
    "rouen",
    "rennes",
    "nantes",
    "orleans",
    "paris",
    "strasbourg",
    "dijon",
    "bordeaux",
    "lyon",
    "toulouse",
    "marseille",
    "ajaccio",
];
const RIVER_CITIES: Record<string, readonly string[]> = {
    seine: ["paris"],
    garonne: ["toulouse", "bordeaux"],
    rhone: ["lyon"],
};

const MOUNTAINS = Object.entries(FRANCE_MAP.mountains);
const RIVERS = Object.entries(FRANCE_MAP.rivers);
const SEAS = Object.entries(FRANCE_MAP.seas);

/** The list block of the figure below the map that matches a map part. */
const LIST_BLOCK: Record<string, string> = {
    alpes: "mountains",
    pyrenees: "mountains",
    massifCentral: "mountains",
    jura: "mountains",
    vosges: "mountains",
    loire: "rivers",
    seine: "rivers",
    garonne: "rivers",
    rhone: "rivers",
    rhin: "rivers",
};

/** A map of France with the borders, seas, mountains, rivers and cities a question asks about, above the matching list. */
const FranceMap: React.FC<FigureProps> = ({ focus, expand }) => {
    const { theme } = useTheme();
    const { tint } = useAccent();
    const on = (key: string) => focus.includes(key);
    const cityKeys = on("prefectures")
        ? PREFECTURES
        : on("cities")
          ? BIG_CITIES
          : focus.flatMap((key) => RIVER_CITIES[key] ?? []);
    const labelProps = {
        fontSize: MAP_LABEL_SIZE,
        fontWeight: "bold",
        textAnchor: "middle",
    } as const;

    return (
        <View style={{ gap: 8 }}>
            <MapCanvas width={FRANCE_MAP.width} height={FRANCE_MAP.height}>
                {FRANCE_MAP.countries.map((country) => (
                    <G key={country.id}>
                        <Path
                            d={country.d}
                            fill={
                                on("borders")
                                    ? tint + "40"
                                    : theme.colors.border
                            }
                            stroke={theme.colors.textMuted}
                            strokeWidth={BORDER_WIDTH}
                        />
                        {on("borders") && country.marker ? (
                            <Circle
                                cx={country.marker.x}
                                cy={country.marker.y}
                                r={2.5}
                                fill={tint}
                            />
                        ) : null}
                        {on("borders") && country.label ? (
                            <SvgText
                                {...labelProps}
                                x={country.label.x}
                                y={country.label.y}
                                fill={theme.colors.text}
                            >
                                {country.name}
                            </SvgText>
                        ) : null}
                    </G>
                ))}
                <Path
                    d={FRANCE_MAP.land}
                    fill={theme.colors.card}
                    stroke={theme.colors.card}
                    strokeWidth={BORDER_WIDTH}
                />
                <Path
                    d={FRANCE_MAP.outline + FRANCE_MAP.openOutline}
                    fill="none"
                    stroke={theme.colors.textMuted}
                    strokeWidth={BORDER_WIDTH}
                />
                <Path
                    d={FRANCE_MAP.regionBorders}
                    fill="none"
                    stroke={theme.colors.border}
                    strokeWidth={BORDER_WIDTH}
                />
                {MOUNTAINS.map(([key, mountain]) => (
                    <G key={key} testID={`figure-block-${key}`}>
                        {on(key) ? (
                            <>
                                <Path
                                    d={mountain.d}
                                    fill="none"
                                    stroke={tint}
                                    strokeOpacity={0.55}
                                    strokeWidth={MOUNTAIN_WIDTH}
                                    strokeLinecap="round"
                                />
                                <SvgText
                                    {...labelProps}
                                    x={mountain.label.x}
                                    y={mountain.label.y}
                                    fill={tint}
                                >
                                    {mountain.name}
                                </SvgText>
                            </>
                        ) : null}
                    </G>
                ))}
                {RIVERS.map(([key, river]) => (
                    <G key={key} testID={`figure-block-${key}`}>
                        <Path
                            d={river.d}
                            fill="none"
                            stroke={on(key) ? tint : theme.colors.primary}
                            strokeOpacity={on(key) ? 1 : 0.45}
                            strokeWidth={
                                on(key) ? FOCUS_RIVER_WIDTH : RIVER_WIDTH
                            }
                        />
                        {on(key) ? (
                            <SvgText
                                {...labelProps}
                                x={river.label.x}
                                y={river.label.y}
                                fill={tint}
                            >
                                {river.name}
                            </SvgText>
                        ) : null}
                    </G>
                ))}
                {SEAS.map(([key, sea]) => (
                    <SvgText
                        key={key}
                        {...labelProps}
                        fontStyle="italic"
                        x={sea.x}
                        y={sea.y}
                        fill={on("seas") ? tint : theme.colors.textMuted}
                        fillOpacity={on("seas") ? 1 : 0.5}
                    >
                        {sea.name}
                    </SvgText>
                ))}
                {cityKeys.map((key) => {
                    const city =
                        FRANCE_MAP.cities[
                            key as keyof typeof FRANCE_MAP.cities
                        ];
                    return (
                        <G key={key}>
                            <Circle
                                cx={city.x}
                                cy={city.y}
                                r={2.4}
                                fill={tint}
                                stroke={theme.colors.card}
                                strokeWidth={0.8}
                            />
                            <SvgText
                                fontSize={MAP_LABEL_SIZE}
                                fontWeight="bold"
                                x={city.x + 4}
                                y={city.y + 3}
                                fill={theme.colors.text}
                            >
                                {city.name}
                            </SvgText>
                        </G>
                    );
                })}
            </MapCanvas>
            <FranceGeography
                focus={focus.map((key) => LIST_BLOCK[key] ?? key)}
                expand={expand}
            />
        </View>
    );
};

export default FranceMap;
