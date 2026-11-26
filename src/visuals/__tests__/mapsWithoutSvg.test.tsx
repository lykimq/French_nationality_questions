import React from "react";
import { render } from "@testing-library/react-native";
import FranceMap from "../FranceMap";
import { AccentProvider } from "../../theme/AccentContext";

jest.mock("react-native/Libraries/TurboModule/TurboModuleRegistry", () => {
    const actual = jest.requireActual(
        "react-native/Libraries/TurboModule/TurboModuleRegistry"
    );
    return {
        ...actual,
        get: (name: string) =>
            name === "RNSVGSvgViewModule" ? null : actual.get(name),
    };
});

jest.mock("../../shared/contexts/ThemeContext", () => ({
    useTheme: () => ({
        themeMode: "light",
        theme: {
            colors: {
                card: "#ffffff",
                border: "#dddddd",
                text: "#111111",
                textSecondary: "#444444",
                textMuted: "#777777",
                divider: "#eeeeee",
                primaryLight: "#DCE6F5",
            },
        },
    }),
}));

describe("a build without react-native-svg", () => {
    it("shows the list and leaves the map out instead of crashing", () => {
        const { queryByTestId, getByTestId } = render(
            <AccentProvider groupId="partie_4">
                <FranceMap focus={["alpes"]} expand />
            </AccentProvider>
        );
        expect(queryByTestId("figure-block-alpes")).toBeNull();
        expect(getByTestId("figure-block-mountains")).toBeTruthy();
    });
});
