import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import type { IoniconName } from "../../../types";
import { ON_FILL, ON_FILL_SOFT } from "../../../theme/palette";

const ICON_RATIO = 0.5;

interface IllustrationProps {
    icon: IoniconName;
    /** Gradient from the top left corner to the bottom right corner. */
    colors: readonly [string, string];
    size?: number;
}

/** A gradient tile with two soft circles and one large icon, drawn in code. */
const Illustration: React.FC<IllustrationProps> = ({
    icon,
    colors,
    size = 96,
}) => (
    <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
            styles.tile,
            { width: size, height: size, borderRadius: size / 4 },
        ]}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
    >
        <View
            style={[
                styles.circle,
                {
                    width: size * 0.7,
                    height: size * 0.7,
                    borderRadius: size * 0.35,
                    top: -size * 0.2,
                    right: -size * 0.2,
                },
            ]}
        />
        <View
            style={[
                styles.circle,
                {
                    width: size * 0.45,
                    height: size * 0.45,
                    borderRadius: size * 0.225,
                    bottom: -size * 0.1,
                    left: -size * 0.1,
                },
            ]}
        />
        <Ionicons name={icon} size={size * ICON_RATIO} color={ON_FILL} />
    </LinearGradient>
);

const styles = StyleSheet.create({
    tile: {
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    circle: {
        position: "absolute",
        backgroundColor: ON_FILL_SOFT,
    },
});

export default Illustration;
