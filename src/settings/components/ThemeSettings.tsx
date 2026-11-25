import React from "react";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { SegmentedControl } from "../../shared/components";
import type { ThemePreference } from "../../types";

const OPTIONS: { value: ThemePreference; label: string }[] = [
    { value: "light", label: "Clair" },
    { value: "dark", label: "Sombre" },
    { value: "system", label: "Système" },
];

const ThemeSettings: React.FC = () => {
    const { themePreference, setThemePreference } = useTheme();

    return (
        <SegmentedControl
            options={OPTIONS}
            value={themePreference}
            onChange={setThemePreference}
        />
    );
};

export default ThemeSettings;
