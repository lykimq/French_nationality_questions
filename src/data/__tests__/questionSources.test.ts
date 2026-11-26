import path from "path";
import Database from "better-sqlite3";
import sources from "../knowledge/question_sources.json";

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

describe("question sources", () => {
    const entries = Object.entries(sources);

    it("only names questions that exist in the database", () => {
        const ids = databaseQuestionIds();
        expect(entries.map(([id]) => id).filter((id) => !ids.has(id))).toEqual(
            []
        );
    });

    it("gives a tier that matches the number of sources", () => {
        const wrong = entries
            .filter(([, entry]) => {
                const count = entry.sources.length;
                const expected = count >= 3 ? "A" : count === 2 ? "B" : "C";
                return entry.tier !== expected;
            })
            .map(([id]) => id);
        expect(wrong).toEqual([]);
    });
});
