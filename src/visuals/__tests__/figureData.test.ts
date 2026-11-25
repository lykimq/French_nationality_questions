import path from "path";
import Database from "better-sqlite3";
import { FIGURE_FOCUS_KEYS, QUESTION_VISUALS } from "../figureData";

const databaseQuestionIds = (): Set<string> => {
    const db = new Database(
        path.join(__dirname, "../../../french_questions.db"),
        { readonly: true }
    );
    const ids = (
        db.prepare("SELECT id FROM questions").all() as { id: string }[]
    ).map((row) => row.id);
    db.close();
    return new Set(ids);
};

describe("question figures", () => {
    const entries = Object.entries(QUESTION_VISUALS);

    it("only maps questions that exist in the database", () => {
        const ids = databaseQuestionIds();
        const missing = entries.map(([id]) => id).filter((id) => !ids.has(id));
        expect(missing).toEqual([]);
    });

    it("uses only known figures and known parts to highlight", () => {
        const problems = entries.flatMap(([id, visual]) => {
            const keys: readonly string[] | undefined =
                FIGURE_FOCUS_KEYS[visual.figure];
            if (!keys) return [`${id}: unknown figure ${visual.figure}`];
            return visual.focus
                .filter((key) => !keys.includes(key))
                .map((key) => `${id}: unknown part ${key}`);
        });
        expect(problems).toEqual([]);
    });
});
