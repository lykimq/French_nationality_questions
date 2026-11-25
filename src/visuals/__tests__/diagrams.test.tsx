import React from "react";
import { render } from "@testing-library/react-native";
import HistoryTimeline from "../HistoryTimeline";
import InstitutionsDiagram from "../InstitutionsDiagram";
import TerritorialLevelsDiagram from "../TerritorialLevelsDiagram";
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

const inChapter = (figure: React.ReactElement) =>
    render(<AccentProvider groupId="partie_2">{figure}</AccentProvider>);

const SENATE_DETAIL = "suffrage universel indirect, six ans";
const COMMUNES_DETAIL = "état civil : naissances, mariages et décès";
const VICHY_DETAIL =
    "régime autoritaire du maréchal Pétain, qui collabore avec l'Allemagne nazie";

describe("figure blocks", () => {
    it("shows every detail when no part is highlighted", () => {
        const { getByText } = inChapter(
            <InstitutionsDiagram focus={[]} expand />
        );
        expect(getByText(SENATE_DETAIL)).toBeTruthy();
    });

    it("keeps only the highlighted block expanded", () => {
        const { getByText, queryByText } = inChapter(
            <InstitutionsDiagram focus={["senate"]} expand />
        );
        expect(getByText(SENATE_DETAIL)).toBeTruthy();
        expect(
            queryByText("tous les cinq ans (élections législatives)")
        ).toBeNull();
        expect(getByText("Assemblée nationale : 577 députés")).toBeTruthy();
    });

    it("highlights without opening the details when expand is false", () => {
        const { getByText, queryByText } = inChapter(
            <InstitutionsDiagram focus={["senate"]} expand={false} />
        );
        expect(getByText("Sénat : 348 sénateurs")).toBeTruthy();
        expect(queryByText(SENATE_DETAIL)).toBeNull();
    });

    it("collapses the other levels of the territorial diagram", () => {
        const { getByText, queryByText } = inChapter(
            <TerritorialLevelsDiagram focus={["communes"]} expand />
        );
        expect(getByText(COMMUNES_DETAIL)).toBeTruthy();
        expect(
            queryByText("le plus récent : Mayotte, créé en 2011")
        ).toBeNull();
    });

    it("shows only the dated titles of the timeline when nothing is highlighted", () => {
        const { getByText, queryByText } = inChapter(
            <HistoryTimeline focus={[]} expand />
        );
        expect(getByText("1940-1944 : régime de Vichy")).toBeTruthy();
        expect(queryByText(VICHY_DETAIL)).toBeNull();
    });

    it("opens the details of the highlighted period of the timeline", () => {
        const { getByText } = inChapter(
            <HistoryTimeline focus={["vichy"]} expand />
        );
        expect(getByText(VICHY_DETAIL)).toBeTruthy();
    });
});
