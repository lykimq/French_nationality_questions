import React from "react";
import { ScreenHeader } from "../shared/components";
import { useAccent } from "../theme/AccentContext";

interface ChapterHeaderProps {
    title: string;
    subtitle?: string;
    onBack: () => void;
}

/** A screen header filled with the color of the chapter around it. */
const ChapterHeader: React.FC<ChapterHeaderProps> = ({
    title,
    subtitle,
    onBack,
}) => {
    const { fill } = useAccent();
    return (
        <ScreenHeader
            title={title}
            subtitle={subtitle}
            onBack={onBack}
            accent={fill}
        />
    );
};

export default ChapterHeader;
