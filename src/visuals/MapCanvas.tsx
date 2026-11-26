import React from "react";
import { StyleSheet, TurboModuleRegistry } from "react-native";
import Svg from "react-native-svg";
import { useTheme } from "../shared/contexts/ThemeContext";

/** False in a build made before react-native-svg was added; maps are then left out instead of crashing. */
const SVG_AVAILABLE = TurboModuleRegistry.get("RNSVGSvgViewModule") !== null;

/** Label size in map units, shared by the maps. */
export const MAP_LABEL_SIZE = 8;

interface MapCanvasProps {
    width: number;
    height: number;
    children: React.ReactNode;
}

/** The sea-colored frame every map is drawn in; it scales to the screen width. */
const MapCanvas: React.FC<MapCanvasProps> = ({ width, height, children }) => {
    const { theme } = useTheme();
    if (!SVG_AVAILABLE) return null;
    return (
        <Svg
            viewBox={`0 0 ${width} ${height}`}
            style={[
                styles.canvas,
                {
                    aspectRatio: width / height,
                    backgroundColor: theme.colors.primaryLight,
                },
            ]}
        >
            {children}
        </Svg>
    );
};

const styles = StyleSheet.create({
    canvas: {
        width: "100%",
        borderRadius: 12,
        overflow: "hidden",
    },
});

export default MapCanvas;
