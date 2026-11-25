import Database from "better-sqlite3";
import { applySchemaSync } from "../../../database/seed/nodeDatabase";
import {
    SEARCH_CATALOG_SQL,
    type SearchCatalogRow,
} from "../../../database/repositories/questionRepository";
import { normalizeForSearch } from "../stringUtils";
import {
    buildSearchCatalog,
    generateSearchSuggestions,
    searchQuestions,
    type SearchCatalog,
} from "../searchQuestions";

const SEED_SQL = `
    INSERT INTO chapters (id, title, sort_order, page_start, page_end)
        VALUES ('partie_1', 'Partie 1', 1, 6, 20);
    INSERT INTO sections (id, chapter_id, level, title, body, page_start,
            page_end, sort_order)
        VALUES ('partie_1.1', 'partie_1', 1, 'La Marseillaise', 'Texte', 8, 8, 1);
    INSERT INTO section_keywords (section_id, keyword)
        VALUES ('partie_1.1', 'Rouget de Lisle');
    INSERT INTO questions (id, section_id, question, explanation,
            source, source_file, source_page_start, source_page_end,
            content_fingerprint)
        VALUES ('p1_l_1', 'partie_1.1', 'Quel est l’hymne national ?',
            'L’hymne national.', 'livret_2026', 'p-08.md', 8, 8, 'fp1');
    INSERT INTO questions (id, question, explanation, source,
            source_file, content_fingerprint)
        VALUES ('vpi_l_127', 'Qu’est-ce qu’une devise ?',
            'Liberté, Égalité, Fraternité.', 'vie_personnelle', 'vp.json', 'fp2');
`;

const loadCatalog = (): SearchCatalog => {
    const db = new Database(":memory:");
    applySchemaSync(db);
    db.exec(SEED_SQL);
    const rows = db.prepare(SEARCH_CATALOG_SQL).all() as SearchCatalogRow[];
    db.close();
    return buildSearchCatalog(rows);
};

const findIds = (catalog: SearchCatalog, query: string): string[] =>
    searchQuestions(catalog, query).results.map((r) => r.id);

describe("normalizeForSearch", () => {
    it("matches curly and straight apostrophes", () => {
        const stored = "Qu’est-ce qu’une devise ?";
        const typed = "Qu'est-ce qu'une devise ?";
        expect(normalizeForSearch(stored)).toBe(normalizeForSearch(typed));
    });

    it("is case and accent insensitive", () => {
        expect(normalizeForSearch("République")).toBe(
            normalizeForSearch("republique")
        );
    });
});

describe("searchQuestions on the database catalog", () => {
    const catalog = loadCatalog();

    it("ranks first a livret question whose section keyword matches", () => {
        expect(findIds(catalog, "rouget")[0]).toBe("p1_l_1");
    });

    it("finds a livret question by the title of its section", () => {
        expect(findIds(catalog, "marseillaise")).toEqual(["p1_l_1"]);
    });

    it("ranks first a question typed with keyboard apostrophes, any case", () => {
        expect(findIds(catalog, "QU'EST-CE QU'UNE DEVISE")[0]).toBe(
            "vpi_l_127"
        );
    });

    it("puts a personal question in the personal group", () => {
        const personal = catalog.allQuestions.find((q) => q.id === "vpi_l_127");
        expect(personal?.contentSource).toBe("vie_personnelle");
        expect(personal?.groupId).toBe("vie_personnelle");
    });

    it("finds a question by its full id only, ignoring case", () => {
        expect(findIds(catalog, "P1_L_1")).toEqual(["p1_l_1"]);
        expect(generateSearchSuggestions(catalog, "vpi_l_127", [])[0]).toEqual({
            text: "vpi_l_127",
            type: "id",
            count: 1,
        });
    });

    it("indexes each question with a unique key", () => {
        expect(catalog.questionTokens.size).toBe(catalog.allQuestions.length);
    });
});
