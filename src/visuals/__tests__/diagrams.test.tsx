import React from "react";
import { render } from "@testing-library/react-native";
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

describe("figure blocks", () => {
    it("shows every detail when no part is highlighted", () => {
        const { getByText } = inChapter(<InstitutionsDiagram focus={[]} />);
        expect(getByText(SENATE_DETAIL)).toBeTruthy();
    });

    it("keeps only the highlighted block expanded", () => {
        const { getByText, queryByText } = inChapter(
            <InstitutionsDiagram focus={["senate"]} />
        );
        expect(getByText(SENATE_DETAIL)).toBeTruthy();
        expect(
            queryByText("tous les cinq ans (élections législatives)")
        ).toBeNull();
        expect(getByText("Assemblée nationale : 577 députés")).toBeTruthy();
    });

    it("collapses the other levels of the territorial diagram", () => {
        const { getByText, queryByText } = inChapter(
            <TerritorialLevelsDiagram focus={["communes"]} />
        );
        expect(getByText(COMMUNES_DETAIL)).toBeTruthy();
        expect(
            queryByText("le plus récent : Mayotte, créé en 2011")
        ).toBeNull();
    });
});
