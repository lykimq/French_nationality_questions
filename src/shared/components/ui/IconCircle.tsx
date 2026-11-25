import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { IoniconName } from "../../../types";
import { ON_FILL } from "../../../theme/palette";

const ICON_RATIO = 0.55;

interface IconCircleProps {
    icon: IoniconName;
    fill: string;
    size: number;
}

/** A round colored badge with a white icon; decorative, so hidden from screen readers. */
const IconCircle: React.FC<IconCircleProps> = ({ icon, fill, size }) => (
    <View
        style={[
            styles.circle,
            {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: fill,
            },
        ]}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
    >
        <Ionicons
            name={icon}
            size={Math.round(size * ICON_RATIO)}
            color={ON_FILL}
        />
    </View>
);

const styles = StyleSheet.create({
    circle: {
        alignItems: "center",
        justifyContent: "center",
    },
});

export default IconCircle;
