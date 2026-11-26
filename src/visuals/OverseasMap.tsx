import React from "react";
import { View } from "react-native";
import { Circle, Path, Text as SvgText } from "react-native-svg";
import { useTheme } from "../shared/contexts/ThemeContext";
import { useAccent } from "../theme/AccentContext";
import { ANTILLES_MAP, WORLD_MAP } from "./geo/world";
import MapCanvas, { MAP_LABEL_SIZE } from "./MapCanvas";
import OverseasFigure from "./OverseasFigure";
import type { FigureProps } from "./types";

const INSET_LABEL_SIZE = 6;
const DOT_RADIUS = 3.2;
const INSET_DOT_RADIUS = 2.2;
const DIMMED_OPACITY = 0.35;

/** Label placement next to a dot: side and vertical shift in map units. */
const LABEL_SIDE: Record<string, { left?: boolean; dy: number }> = {
    nouvelleCaledonie: { left: true, dy: 3 },
    mayotte: { dy: -4 },
    reunion: { dy: 9 },
    saintMartin: { left: true, dy: -2 },
    saintBarthelemy: { dy: 7 },
    guadeloupe: { left: true, dy: 3 },
    martinique: { left: true, dy: 3 },
};
const IN_INSET = Object.keys(ANTILLES_MAP.islands);

/** The overseas territories on a world map, plus a Caribbean inset for the Antilles, above the matching list. */
const OverseasMap: React.FC<FigureProps> = ({ focus, expand }) => {
    const { theme } = useTheme();
    const { tint } = useAccent();
    const on = (key: string) => focus.includes(key);
    const lit = (status: string) =>
        on("total") ||
        (status === "dr" ? on("departmentsRegions") : on("specialStatus"));
    const anyLit =
        on("total") || on("departmentsRegions") || on("specialStatus");
    const focused = anyLit || on("antilles");

    const dot = (
        key: string,
        t: { x: number; y: number; name: string; status: string },
        showLabel: boolean,
        inset = false
    ) => {
        const side = LABEL_SIDE[key] ?? { dy: 3 };
        const active =
            (on("antilles") && IN_INSET.includes(key)) || lit(t.status);
        return (
            <React.Fragment key={key}>
                <Circle
                    cx={t.x}
                    cy={t.y}
                    r={inset ? INSET_DOT_RADIUS : DOT_RADIUS}
                    fill={t.status === "dr" ? tint : theme.colors.card}
                    stroke={tint}
                    strokeWidth={1.2}
                    opacity={active || !focused ? 1 : DIMMED_OPACITY}
                />
                {showLabel ? (
                    <SvgText
                        x={t.x + (side.left ? -5 : 5)}
                        y={t.y + side.dy}
                        fontSize={inset ? INSET_LABEL_SIZE : MAP_LABEL_SIZE}
                        fontWeight="bold"
                        textAnchor={side.left ? "end" : "start"}
                        fill={theme.colors.text}
                    >
                        {t.name}
                    </SvgText>
                ) : null}
            </React.Fragment>
        );
    };

    return (
        <View style={{ gap: 8 }}>
            <MapCanvas width={WORLD_MAP.width} height={WORLD_MAP.height}>
                <Path
                    d={WORLD_MAP.land}
                    fill={theme.colors.card}
                    stroke={theme.colors.textMuted}
                    strokeWidth={0.3}
                />
                <Circle
                    cx={WORLD_MAP.france.x}
                    cy={WORLD_MAP.france.y}
                    r={DOT_RADIUS}
                    fill={theme.colors.textMuted}
                />
                {Object.entries(WORLD_MAP.territories).map(([key, t]) =>
                    dot(key, t, lit(t.status) && !IN_INSET.includes(key))
                )}
            </MapCanvas>
            {on("antilles") ? (
                <MapCanvas
                    width={ANTILLES_MAP.width}
                    height={ANTILLES_MAP.height}
                >
                    <Path
                        d={ANTILLES_MAP.land}
                        fill={theme.colors.card}
                        stroke={theme.colors.textMuted}
                        strokeWidth={0.3}
                    />
                    {Object.entries(ANTILLES_MAP.islands).map(([key, t]) =>
                        dot(key, t, true, true)
                    )}
                </MapCanvas>
            ) : null}
            <OverseasFigure focus={focus} expand={expand} />
        </View>
    );
};

export default OverseasMap;
