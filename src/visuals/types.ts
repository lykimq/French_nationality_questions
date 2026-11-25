export interface FigureProps {
    /** Keys of the parts to highlight; empty shows the plain figure. */
    readonly focus: readonly string[];
    /** False highlights the parts without opening their detail lines. */
    readonly expand: boolean;
}
