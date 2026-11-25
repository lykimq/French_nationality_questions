import path from "path";
import Database from "better-sqlite3";
import { CHAPTER_ACCENT_IDS, getChapterAccent } from "../chapterAccents";
import { palettes } from "../palette";

const WHITE = "#FFFFFF";
const DARK_CARD = palettes.dark.card;
const LIGHT_CARD = palettes.light.card;
const MIN_CONTRAST = 4.5;

const channel = (hex: string, start: number): number => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string): number =>
    0.2126 * channel(hex, 1) +
    0.7152 * channel(hex, 3) +
    0.0722 * channel(hex, 5);

const contrast = (a: string, b: string): number => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
};

const databaseGroupIds = (): string[] => {
    const db = new Database(
        path.join(__dirname, "../../../french_questions.db"),
        { readonly: true }
    );
    const chapterIds = (
        db.prepare("SELECT id FROM chapters").all() as { id: string }[]
    ).map((row) => row.id);
    db.close();
    return [...chapterIds, "vie_personnelle"];
};

describe("chapter accents", () => {
    it("defines an accent for every group in the database", () => {
        expect([...CHAPTER_ACCENT_IDS].sort()).toEqual(
            databaseGroupIds().sort()
        );
    });

    it.each(CHAPTER_ACCENT_IDS)(
        "%s keeps text readable in both modes",
        (groupId) => {
            const light = getChapterAccent(groupId, "light");
            const dark = getChapterAccent(groupId, "dark");

            expect(contrast(WHITE, light.fill)).toBeGreaterThanOrEqual(
                MIN_CONTRAST
            );
            expect(contrast(light.tint, LIGHT_CARD)).toBeGreaterThanOrEqual(
                MIN_CONTRAST
            );
            expect(contrast(WHITE, dark.fill)).toBeGreaterThanOrEqual(
                MIN_CONTRAST
            );
            expect(contrast(dark.tint, DARK_CARD)).toBeGreaterThanOrEqual(
                MIN_CONTRAST
            );
        }
    );

    it("names the group when it has no accent", () => {
        expect(() => getChapterAccent("partie_9", "light")).toThrow(
            'No accent color defined for group "partie_9"'
        );
    });
});
