import React, { createContext, useContext, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../shared/contexts/ThemeContext";
import FormattedText from "../shared/components/FormattedText";
import { useAccent } from "../theme/AccentContext";

const TITLE_SCALE = 1.05;
const NOTE_SCALE = 0.9;
const FOCUS_BORDER_WIDTH = 3;
const FOCUS_BACKGROUND_ALPHA = "1A";

interface FigureState {
    focus: readonly string[];
    /** Whether a highlighted block shows its detail lines. */
    expand: boolean;
    /** Whether blocks show their details when nothing is highlighted. */
    idleDetails: boolean;
}

const FigureContext = createContext<FigureState>({
    focus: [],
    expand: true,
    idleDetails: true,
});

interface FigureRootProps extends Partial<FigureState> {
    children: React.ReactNode;
}

/** Tells the blocks of one figure which parts a question highlights. */
export const FigureRoot: React.FC<FigureRootProps> = ({
    focus = [],
    expand = true,
    idleDetails = true,
    children,
}) => {
    const value = useMemo(
        () => ({ focus, expand, idleDetails }),
        [focus, expand, idleDetails]
    );
    return (
        <FigureContext.Provider value={value}>
            {children}
        </FigureContext.Provider>
    );
};

interface FigureBlockProps {
    /** Key a question can highlight. */
    id: string;
    title: string;
    /** One short line under the title, such as the role of the block. */
    note?: string;
    /** Detail lines; see `FigureRoot` for when they show. */
    lines?: React.ReactNode;
    /** Nested blocks; always shown. */
    children?: React.ReactNode;
}

/** A labeled box of a diagram; it gets the chapter color when a question highlights it. */
const FigureBlock: React.FC<FigureBlockProps> = ({
    id,
    title,
    note,
    lines,
    children,
}) => {
    const { theme } = useTheme();
    const accent = useAccent();
    const { focus, expand, idleDetails } = useContext(FigureContext);
    const focused = focus.includes(id);
    const showDetails = focused ? expand : focus.length === 0 && idleDetails;
    const collapsed = !showDetails && !children;

    return (
        <View
            testID={`figure-block-${id}`}
            style={[
                styles.block,
                collapsed && styles.collapsed,
                {
                    backgroundColor: focused
                        ? accent.tint + FOCUS_BACKGROUND_ALPHA
                        : theme.colors.card,
                    borderColor: focused ? accent.tint : theme.colors.border,
                    borderWidth: focused
                        ? FOCUS_BORDER_WIDTH
                        : StyleSheet.hairlineWidth,
                },
            ]}
        >
            <FormattedText
                scale={TITLE_SCALE}
                style={[
                    styles.title,
                    { color: focused ? accent.tint : theme.colors.text },
                ]}
            >
                {title}
            </FormattedText>
            {showDetails && note ? (
                <FormattedText
                    scale={NOTE_SCALE}
                    style={{ color: theme.colors.textSecondary }}
                >
                    {note}
                </FormattedText>
            ) : null}
            {showDetails ? lines : null}
            {children}
        </View>
    );
};

/** One line of a block: a muted bullet and text. */
export const FigureLine: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const { theme } = useTheme();
    return (
        <View style={styles.line}>
            <FormattedText
                scale={NOTE_SCALE}
                style={[styles.bullet, { color: theme.colors.textMuted }]}
            >
                •
            </FormattedText>
            <FormattedText
                scale={NOTE_SCALE}
                style={[styles.lineText, { color: theme.colors.text }]}
            >
                {children}
            </FormattedText>
        </View>
    );
};

/** A downward arrow between two blocks, with an optional label. */
export const FigureArrow: React.FC<{ label?: string }> = ({ label }) => {
    const { theme } = useTheme();
    return (
        <View style={styles.arrow}>
            <Ionicons
                name="arrow-down"
                size={20}
                color={theme.colors.textMuted}
            />
            {label ? (
                <FormattedText
                    scale={NOTE_SCALE}
                    style={{ color: theme.colors.textMuted }}
                >
                    {label}
                </FormattedText>
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    list: {
        gap: 8,
    },
    arrow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 4,
    },
    block: {
        borderRadius: 12,
        padding: 12,
        gap: 4,
    },
    collapsed: {
        paddingVertical: 8,
    },
    title: {
        fontWeight: "700",
    },
    line: {
        flexDirection: "row",
        gap: 6,
    },
    bullet: {
        width: 10,
    },
    lineText: {
        flex: 1,
    },
});

export default FigureBlock;

export interface BlockItem {
    readonly id: string;
    readonly title: string;
    readonly note?: string;
    readonly lines?: readonly string[];
}

/** Blocks built from data: one block per item, with its detail lines. */
export const FigureBlockList: React.FC<{ items: readonly BlockItem[] }> = ({
    items,
}) => (
    <View style={styles.list}>
        {items.map((item) => (
            <FigureBlock
                key={item.id}
                id={item.id}
                title={item.title}
                note={item.note}
                lines={
                    item.lines ? (
                        <>
                            {item.lines.map((line) => (
                                <FigureLine key={line}>{line}</FigureLine>
                            ))}
                        </>
                    ) : undefined
                }
            />
        ))}
    </View>
);
