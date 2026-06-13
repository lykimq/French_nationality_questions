/**
 * Standalone database seeder (Node.js / better-sqlite3).
 *
 * Creates french_questions.db in the project root with all questions
 * from the three JSON sources, deduplicated by content fingerprint.
 *
 * Run with:   node scripts/seedDatabase.js
 */

const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// ─── Paths ────────────────────────────────────────────────────────────────────
const DATA_BASE = path.join(__dirname, "../src/data");
const DB_PATH = path.join(__dirname, "../french_questions.db");

// ─── Normalisation & fingerprinting ──────────────────────────────────────────
function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[·—«»“”‘’"']/g, "")
        .replace(/[?!.:,;]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}
function fingerprint(text) {
    return crypto.createHash("sha256").update(normalize(text)).digest("hex");
}

// ─── Category / file mappings ─────────────────────────────────────────────────
const FILE_TO_CATEGORY = {
    "formation/principes_et_valeurs":             "principes_et_valeurs",
    "formation/histoire_geographie_et_culture":   "histoire_geographie_culture",
    "formation/droits_et_devoirs":                "droits_et_devoirs",
    "formation/system_et_politique":              "system_et_politique",
    "formation/vivre_dans_la_societe_francaise":  "vivre_en_france",
    "new_livret/administration_locale":           "system_et_politique",
    "new_livret/arts_culture_sports":             "histoire_geographie_culture",
    "new_livret/ddhc":                            "droits_et_devoirs",
    "new_livret/democratie_politique":            "system_et_politique",
    "new_livret/droits_devoirs":                  "droits_et_devoirs",
    "new_livret/france_europe_monde":             "histoire_geographie_culture",
    "new_livret/geographie_sites":                "histoire_geographie_culture",
    "new_livret/principes_valeurs":               "principes_et_valeurs",
    "new_livret/reperes_historiques":             "histoire_geographie_culture",
    "new_livret/vie_personnelle_integration":      "vivre_en_france",
    "test_civic/principes_et_valeurs":            "principes_et_valeurs",
    "test_civic/system_et_politique":             "system_et_politique",
    "test_civic/droits_et_devoirs":               "droits_et_devoirs",
    "test_civic/histoire_geographie_et_culture":  "histoire_geographie_culture",
    "test_civic/hist_geo_part1":                  "histoire_geographie_culture",
    "test_civic/hist_geo_part2":                  "histoire_geographie_culture",
    "test_civic/vivre_dans_la_societe_francaise": "vivre_en_france",
};

const FILE_TO_SUBCATEGORY = {
    "new_livret/administration_locale":      "administration_locale",
    "new_livret/arts_culture_sports":        "heritage_culturel",
    "new_livret/ddhc":                       "ddhc",
    "new_livret/democratie_politique":       "democratie_vote",
    "new_livret/droits_devoirs":             "droits_fondamentaux",
    "new_livret/france_europe_monde":        "france_europe_monde",
    "new_livret/geographie_sites":           "geographie_territoires",
    "new_livret/principes_valeurs":          "valeurs_republicaines",
    "new_livret/reperes_historiques":        "reperes_historiques",
    "new_livret/vie_personnelle_integration":"vie_personnelle",
};

const SUBTHEME_TO_SUBCATEGORY = {
    fundamental_rights:           "droits_fondamentaux",
    obligations_duties:           "obligations_devoirs",
    situational_rights:           "droits_situationnels",
    democracy_vote:               "democratie_vote",
    organization_republic:        "organisation_republique",
    european_institutions:        "institutions_europeennes",
    devise_symboles:              "devise_symboles",
    laicite:                      "laicite",
    situational_principles:       "valeurs_republicaines",
    historical_periods:           "reperes_historiques",
    territories_geography:        "geographie_territoires",
    heritage:                     "heritage_culturel",
    residence:                    "vie_personnelle",
    healthcare:                   "sante",
    work:                         "travail",
    parental_authority_education: "autorite_parentale_education",
};

// ─── Richness scoring ─────────────────────────────────────────────────────────
function richness(q) {
    let s = 0;
    if (q.hasAnswers)            s += 40;
    if (q.explanation.length > 300) s += 20;
    else if (q.explanation.length > 150) s += 10;
    if (q.image_path)            s += 5;
    if (q.source === "test_civic")  s += 3;
    if (q.source === "new_livret")  s += 2;
    if (q.source === "formation")   s += 1;
    return s;
}

// ─── Source files ─────────────────────────────────────────────────────────────
const FORMATION_FILES = {
    "formation/principes_et_valeurs":            "knowledge/formation/principes_et_valeurs.json",
    "formation/histoire_geographie_et_culture":  "knowledge/formation/histoire_geographie_et_culture.json",
    "formation/droits_et_devoirs":               "knowledge/formation/droits_et_devoirs.json",
    "formation/system_et_politique":             "knowledge/formation/system_et_politique.json",
    "formation/vivre_dans_la_societe_francaise": "knowledge/formation/vivre_dans_la_societe_francaise.json",
};
const LIVRET_FILES = {
    "new_livret/administration_locale":          "knowledge/new_livret/administration_locale.json",
    "new_livret/arts_culture_sports":            "knowledge/new_livret/arts_culture_sports.json",
    "new_livret/ddhc":                           "knowledge/new_livret/ddhc.json",
    "new_livret/democratie_politique":           "knowledge/new_livret/democratie_politique.json",
    "new_livret/droits_devoirs":                 "knowledge/new_livret/droits_devoirs.json",
    "new_livret/france_europe_monde":            "knowledge/new_livret/france_europe_monde.json",
    "new_livret/geographie_sites":               "knowledge/new_livret/geographie_sites.json",
    "new_livret/principes_valeurs":              "knowledge/new_livret/principes_valeurs.json",
    "new_livret/reperes_historiques":            "knowledge/new_livret/reperes_historiques.json",
    "new_livret/vie_personnelle_integration":     "knowledge/new_livret/vie_personnelle_integration.json",
};
const CIVIC_FILES = {
    "test_civic/principes_et_valeurs":           "test_civic/principes_et_valeurs.json",
    "test_civic/system_et_politique":            "test_civic/system_et_politique.json",
    "test_civic/droits_et_devoirs":              "test_civic/droits_et_devoirs.json",
    "test_civic/histoire_geographie_et_culture": "test_civic/histoire_geographie_et_culture.json",
    "test_civic/hist_geo_part1":                 "test_civic/hist_geo_part1.json",
    "test_civic/hist_geo_part2":                 "test_civic/hist_geo_part2.json",
    "test_civic/vivre_dans_la_societe_francaise":"test_civic/vivre_dans_la_societe_francaise.json",
};

// ─── Schema ───────────────────────────────────────────────────────────────────
const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS categories (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    icon        TEXT,
    description TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sub_categories (
    id          TEXT PRIMARY KEY,
    category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS questions (
    id                  TEXT PRIMARY KEY,
    category_id         TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    sub_category_id     TEXT REFERENCES sub_categories(id) ON DELETE SET NULL,
    question            TEXT NOT NULL,
    explanation         TEXT NOT NULL,
    image_path          TEXT,
    source              TEXT NOT NULL,
    question_type       TEXT,
    sort_order          INTEGER NOT NULL DEFAULT 0,
    content_fingerprint TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category_id, source);
CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_fingerprint ON questions(content_fingerprint);

CREATE TABLE IF NOT EXISTS answers (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    text        TEXT NOT NULL,
    is_correct  INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_answers_question ON answers(question_id);

CREATE TABLE IF NOT EXISTS db_meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
`;

// ─── Main ─────────────────────────────────────────────────────────────────────
function seed() {
    console.log("Opening database:", DB_PATH);
    if (fs.existsSync(DB_PATH)) {
        fs.unlinkSync(DB_PATH);
        console.log("Removed existing database for fresh seed.");
    }

    const db = new Database(DB_PATH);
    db.exec(SCHEMA);
    db.prepare("INSERT OR IGNORE INTO db_meta VALUES (?,?)").run("schema_version", "1");
    db.prepare("INSERT OR IGNORE INTO db_meta VALUES (?,?)").run("seeded_at", "");
    db.prepare("INSERT OR IGNORE INTO db_meta VALUES (?,?)").run("seed_version", "0");

    // ── 1. Categories ────────────────────────────────────────────────────────
    const CATEGORIES = [
        { id: "principes_et_valeurs", title: "Principes et valeurs de la République", icon: "flag", description: "La devise, les symboles, la laïcité et les valeurs fondamentales.", sort_order: 1 },
        { id: "system_et_politique",  title: "Système politique et institutions",     icon: "institution", description: "La Constitution, le gouvernement, le Parlement et les institutions européennes.", sort_order: 2 },
        { id: "droits_et_devoirs",    title: "Droits et devoirs",                     icon: "scale", description: "Les droits fondamentaux, les obligations légales et la citoyenneté.", sort_order: 3 },
        { id: "histoire_geographie_culture", title: "Histoire, géographie et culture", icon: "map", description: "L'histoire, la géographie, le patrimoine culturel.", sort_order: 4 },
        { id: "vivre_en_france",      title: "Vivre dans la société française",        icon: "home", description: "La vie quotidienne, l'intégration, la santé, le travail.", sort_order: 5 },
    ];
    const insertCat = db.prepare("INSERT OR IGNORE INTO categories (id,title,icon,description,sort_order) VALUES (?,?,?,?,?)");
    for (const c of CATEGORIES) insertCat.run(c.id, c.title, c.icon, c.description, c.sort_order);

    // ── 2. Sub-categories ────────────────────────────────────────────────────
    const SUBCATS = [
        { id: "devise_symboles",      category_id: "principes_et_valeurs",      title: "Devise et symboles",                sort_order: 1 },
        { id: "laicite",              category_id: "principes_et_valeurs",      title: "Laïcité",                           sort_order: 2 },
        { id: "valeurs_republicaines",category_id: "principes_et_valeurs",      title: "Valeurs républicaines",             sort_order: 3 },
        { id: "democratie_vote",      category_id: "system_et_politique",       title: "Démocratie et vote",                sort_order: 1 },
        { id: "organisation_republique",category_id:"system_et_politique",      title: "Organisation de la République",     sort_order: 2 },
        { id: "administration_locale",category_id: "system_et_politique",       title: "Administration locale",             sort_order: 3 },
        { id: "institutions_europeennes",category_id:"system_et_politique",     title: "Institutions européennes",          sort_order: 4 },
        { id: "droits_fondamentaux",  category_id: "droits_et_devoirs",         title: "Droits fondamentaux",               sort_order: 1 },
        { id: "ddhc",                 category_id: "droits_et_devoirs",         title: "Déclaration des droits de l'homme", sort_order: 2 },
        { id: "obligations_devoirs",  category_id: "droits_et_devoirs",         title: "Obligations et devoirs",            sort_order: 3 },
        { id: "droits_situationnels", category_id: "droits_et_devoirs",         title: "Droits en situation",               sort_order: 4 },
        { id: "reperes_historiques",  category_id: "histoire_geographie_culture",title: "Repères historiques",              sort_order: 1 },
        { id: "geographie_territoires",category_id:"histoire_geographie_culture",title: "Géographie et territoires",        sort_order: 2 },
        { id: "heritage_culturel",    category_id: "histoire_geographie_culture",title: "Patrimoine et culture",            sort_order: 3 },
        { id: "france_europe_monde",  category_id: "histoire_geographie_culture",title: "France, Europe et monde",          sort_order: 4 },
        { id: "vie_personnelle",       category_id: "vivre_en_france",           title: "Vie personnelle et intégration",   sort_order: 1 },
        { id: "sante",                category_id: "vivre_en_france",           title: "Santé",                             sort_order: 2 },
        { id: "travail",              category_id: "vivre_en_france",           title: "Travail",                           sort_order: 3 },
        { id: "autorite_parentale_education",category_id:"vivre_en_france",     title: "Autorité parentale et éducation",  sort_order: 4 },
    ];
    const insertSub = db.prepare("INSERT OR IGNORE INTO sub_categories (id,category_id,title,sort_order) VALUES (?,?,?,?)");
    for (const s of SUBCATS) insertSub.run(s.id, s.category_id, s.title, s.sort_order);

    // ── 3. Questions (with dedup) ─────────────────────────────────────────────
    const insertQ = db.prepare(`
        INSERT INTO questions
            (id, category_id, sub_category_id, question, explanation, image_path, source, question_type, sort_order, content_fingerprint)
        VALUES (?,?,?,?,?,?,?,?,?,?)
    `);
    const updateQ = db.prepare(`
        UPDATE questions SET
            category_id=?, sub_category_id=?, explanation=?, image_path=?, source=?, question_type=?
        WHERE content_fingerprint=?
    `);
    const getByFp = db.prepare("SELECT id,explanation,image_path,source FROM questions WHERE content_fingerprint=?");

    let inserted = 0, updated = 0, skipped = 0, invalid = 0;

    // Stored MCQ data keyed by question id (for answer seeder)
    const mcqData = new Map();

    function upsert(q) {
        if (!q.question || !q.explanation) { invalid++; return; }
        const fp = fingerprint(q.question);
        const existing = getByFp.get(fp);

        if (!existing) {
            insertQ.run(q.id, q.category_id, q.sub_category_id, q.question, q.explanation, q.image_path, q.source, q.question_type, q.sort_order, fp);
            inserted++;
        } else {
            const existScore = richness({ explanation: existing.explanation, image_path: existing.image_path, source: existing.source, hasAnswers: existing.source === "test_civic" });
            const newScore   = richness({ explanation: q.explanation, image_path: q.image_path, source: q.source, hasAnswers: q.hasAnswers });
            if (newScore > existScore) {
                updateQ.run(q.category_id, q.sub_category_id, q.explanation, q.image_path, q.source, q.question_type, fp);
                updated++;
            } else {
                skipped++;
            }
        }
    }

    // Formation
    for (const [key, rel] of Object.entries(FORMATION_FILES)) {
        const file = JSON.parse(fs.readFileSync(path.join(DATA_BASE, rel), "utf8"));
        (file.questions || []).forEach((q, i) => {
            upsert({ id: q.id, category_id: FILE_TO_CATEGORY[key], sub_category_id: null, question: q.question, explanation: q.explanation || "", image_path: q.image || null, source: "formation", question_type: null, sort_order: i, hasAnswers: false });
        });
    }

    // New Livret
    for (const [key, rel] of Object.entries(LIVRET_FILES)) {
        const file = JSON.parse(fs.readFileSync(path.join(DATA_BASE, rel), "utf8"));
        (file.questions || []).forEach((q, i) => {
            upsert({ id: q.id, category_id: FILE_TO_CATEGORY[key], sub_category_id: FILE_TO_SUBCATEGORY[key] || null, question: q.question, explanation: q.explanation || "", image_path: q.image || null, source: "new_livret", question_type: null, sort_order: i, hasAnswers: false });
        });
    }

    // Test Civic
    for (const [key, rel] of Object.entries(CIVIC_FILES)) {
        const file = JSON.parse(fs.readFileSync(path.join(DATA_BASE, rel), "utf8"));
        (file.questions || []).forEach((q, i) => {
            const subCat = q.subTheme ? (SUBTHEME_TO_SUBCATEGORY[q.subTheme] || null) : null;
            upsert({ id: q.id, category_id: FILE_TO_CATEGORY[key], sub_category_id: subCat, question: q.question, explanation: q.explanation || q.correctAnswer || "", image_path: null, source: "test_civic", question_type: q.questionType || null, sort_order: i, hasAnswers: true });
            if (q.correctAnswer) mcqData.set(String(q.id), { correct: q.correctAnswer, incorrect: q.incorrectAnswers || [] });
        });
    }

    console.log(`Questions — inserted: ${inserted}, updated (richer version): ${updated}, skipped (duplicate): ${skipped}, invalid: ${invalid}`);

    // ── 4. Answers (MCQ) ─────────────────────────────────────────────────────
    const insertA = db.prepare("INSERT INTO answers (question_id, text, is_correct) VALUES (?,?,?)");
    const existsQ = db.prepare("SELECT id FROM questions WHERE id=? AND source='test_civic'");
    const delA    = db.prepare("DELETE FROM answers WHERE question_id=?");

    let answerRows = 0;
    const insertAnswers = db.transaction(() => {
        for (const [qid, data] of mcqData.entries()) {
            if (!existsQ.get(qid)) continue; // merged away, skip
            delA.run(qid);
            insertA.run(qid, data.correct, 1);
            answerRows++;
            for (const wrong of data.incorrect) {
                insertA.run(qid, wrong, 0);
                answerRows++;
            }
        }
    });
    insertAnswers();
    console.log(`Answers — ${answerRows} rows inserted`);

    // ── 5. Finalize metadata ──────────────────────────────────────────────────
    db.prepare("UPDATE db_meta SET value=? WHERE key='seeded_at'").run(new Date().toISOString());
    db.prepare("UPDATE db_meta SET value=? WHERE key='seed_version'").run("1");

    // ── 6. Verification report ────────────────────────────────────────────────
    console.log("\n=== DATABASE VERIFICATION ===");
    const catTitles = { principes_et_valeurs: "Principes et valeurs", system_et_politique: "Système politique", droits_et_devoirs: "Droits et devoirs", histoire_geographie_culture: "Histoire, géographie, culture", vivre_en_france: "Vivre en France" };

    const rows = db.prepare(`
        SELECT q.category_id,
               COUNT(DISTINCT q.id) as total,
               COUNT(DISTINCT a.question_id) as with_mcq
        FROM questions q
        LEFT JOIN answers a ON a.question_id = q.id AND a.is_correct = 1
        GROUP BY q.category_id
        ORDER BY q.category_id
    `).all();

    let grandTotal = 0, grandMcq = 0;
    for (const r of rows) {
        const label = catTitles[r.category_id] || r.category_id;
        console.log(`\n${label}`);
        console.log(`  Total questions : ${r.total}`);
        console.log(`  MCQ questions   : ${r.with_mcq}  ← usable in exam`);
        console.log(`  Review-only     : ${r.total - r.with_mcq}  ← flashcard / reading`);
        grandTotal += r.total;
        grandMcq   += r.with_mcq;
    }

    const metaRows = db.prepare("SELECT * FROM db_meta").all();
    console.log("\n=== TOTALS ===");
    console.log(`Total unique questions in DB : ${grandTotal}`);
    console.log(`Questions usable in exam     : ${grandMcq}  (MCQ with correct/wrong options)`);
    console.log(`Questions for review/flashcard: ${grandTotal - grandMcq}`);
    console.log(`\n=== METADATA ===`);
    for (const m of metaRows) console.log(`${m.key}: ${m.value}`);

    const dbSize = fs.statSync(DB_PATH).size;
    console.log(`\nDatabase file: ${DB_PATH}`);
    console.log(`File size: ${(dbSize / 1024).toFixed(1)} KB`);

    db.close();
    console.log("\n✓ Database created successfully.");
}

seed();
