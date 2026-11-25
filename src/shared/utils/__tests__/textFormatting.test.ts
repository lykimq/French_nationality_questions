import {
    DEFAULT_TEXT_SETTINGS,
    getTextStyles,
    parseStoredSettings,
} from "../textFormatting";

describe("parseStoredSettings", () => {
    it("gives the default line spacing to settings saved before it existed", () => {
        expect(parseStoredSettings('{"fontSize":20}')).toEqual({
            fontSize: 20,
            lineSpacing: DEFAULT_TEXT_SETTINGS.lineSpacing,
        });
    });

    it("rejects stored text without a numeric fontSize", () => {
        expect(parseStoredSettings('{"fontSize":"big"}')).toBeNull();
    });
});

describe("getTextStyles", () => {
    it("sizes a caption from the body size with the scale", () => {
        expect(
            getTextStyles({ fontSize: 20, lineSpacing: "normal" }, 0.8)
        ).toEqual({ fontSize: 16, lineHeight: 24 });
    });

    it("scales line height with font size and spacing", () => {
        expect(getTextStyles({ fontSize: 20, lineSpacing: "large" })).toEqual({
            fontSize: 20,
            lineHeight: 34,
        });
    });
});
