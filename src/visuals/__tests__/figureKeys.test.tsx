import React from "react";
import { render } from "@testing-library/react-native";
import { FIGURES } from "../registry";
import { FIGURE_FOCUS_KEYS, type FigureId } from "../figureData";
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
            },
        },
    }),
}));

const figureIds = Object.keys(FIGURE_FOCUS_KEYS) as FigureId[];

describe("figure parts", () => {
    it.each(figureIds)(
        "%s has a block for every part a question can highlight",
        (figureId) => {
            const { Component } = FIGURES[figureId];
            const { queryByTestId } = render(
                <AccentProvider groupId="partie_2">
                    <Component focus={[]} expand />
                </AccentProvider>
            );
            const missing = FIGURE_FOCUS_KEYS[figureId].filter(
                (key) => !queryByTestId(`figure-block-${key}`)
            );
            expect(missing).toEqual([]);
        }
    );
});
