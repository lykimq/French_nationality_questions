export const findQuestionIndexById = <T extends { id: number | string }>(
    questions: readonly T[],
    questionId: string | number | null | undefined
): number => {
    if (questionId == null || questionId === "") {
        return -1;
    }
    return questions.findIndex((q) => String(q.id) === String(questionId));
};

export const resolveQuestionIndex = <T extends { id: number | string }>(
    questions: readonly T[],
    options: {
        questionId?: string | number | null;
        initialIndex?: number;
    } = {}
): number => {
    const { questionId, initialIndex = 0 } = options;

    if (questions.length === 0) {
        return 0;
    }

    if (questionId != null && questionId !== "") {
        const indexFromId = findQuestionIndexById(questions, questionId);
        if (indexFromId >= 0) {
            return indexFromId;
        }
    }

    return Math.max(0, Math.min(initialIndex, questions.length - 1));
};

export interface ExplanationBullet {
    /** Date or period shown first, such as "1789" or "1792-1804". */
    readonly lead: string | null;
    readonly text: string;
}

export type ExplanationBlock =
    | { readonly type: "paragraph"; readonly text: string }
    | {
          readonly type: "bullets";
          readonly items: readonly ExplanationBullet[];
      };

const BULLET_LINE = /^\s*[-•]\s+(.*\S)\s*$/;
// "1789 : text" or "14 juillet 1789 : text": a short lead that holds a year.
const DATED_BULLET = /^(.{1,24}?)\s:\s+(.+)$/;
const YEAR = /\b\d{4}\b/;

const toBullet = (line: string): ExplanationBullet => {
    const dated = DATED_BULLET.exec(line);
    if (dated && YEAR.test(dated[1])) {
        return { lead: dated[1], text: dated[2] };
    }
    return { lead: null, text: line };
};

/** Splits an explanation into paragraphs and "- " bullet lists. */
export const parseExplanation = (text: string): ExplanationBlock[] => {
    const blocks: ExplanationBlock[] = [];
    let paragraph: string[] = [];
    let bullets: ExplanationBullet[] = [];

    const flushParagraph = () => {
        if (paragraph.length > 0) {
            blocks.push({ type: "paragraph", text: paragraph.join(" ") });
            paragraph = [];
        }
    };
    const flushBullets = () => {
        if (bullets.length > 0) {
            blocks.push({ type: "bullets", items: bullets });
            bullets = [];
        }
    };

    for (const line of text.split("\n")) {
        const bullet = BULLET_LINE.exec(line);
        if (bullet) {
            flushParagraph();
            bullets.push(toBullet(bullet[1]));
        } else if (line.trim() === "") {
            flushParagraph();
            flushBullets();
        } else {
            flushBullets();
            paragraph.push(line.trim());
        }
    }
    flushParagraph();
    flushBullets();
    return blocks;
};
