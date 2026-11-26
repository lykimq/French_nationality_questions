import React from "react";
import { render } from "@testing-library/react-native";
import EuropeMap from "../EuropeMap";
import FranceMap from "../FranceMap";
import OverseasMap from "../OverseasMap";
import { FIGURE_FOCUS_KEYS } from "../figureData";
import { AccentProvider } from "../../theme/AccentContext";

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
                primary: "#1F4E9E",
                primaryLight: "#DCE6F5",
                error: "#C62828",
            },
        },
    }),
}));

const inChapter = (figure: React.ReactElement) =>
    render(<AccentProvider groupId="partie_4">{figure}</AccentProvider>);

describe("maps", () => {
    it("draws every part of the France map, with its cities, a question can highlight", () => {
        for (const key of FIGURE_FOCUS_KEYS.franceMap) {
            expect(() =>
                inChapter(<FranceMap focus={[key]} expand />)
            ).not.toThrow();
        }
    });

    it("draws every part of the Europe map", () => {
        for (const key of FIGURE_FOCUS_KEYS.europeMap) {
            expect(() =>
                inChapter(<EuropeMap focus={[key]} expand />)
            ).not.toThrow();
        }
    });

    it("draws the overseas map with and without the Antilles inset", () => {
        for (const key of FIGURE_FOCUS_KEYS.overseasMap) {
            expect(() =>
                inChapter(<OverseasMap focus={[key]} expand />)
            ).not.toThrow();
        }
    });
});
