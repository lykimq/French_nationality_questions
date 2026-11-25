import React from "react";

import { DatabaseProvider } from "../contexts/DatabaseContext";
import { DataProvider } from "../contexts/DataContext";
import { IconProvider } from "../contexts/IconContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import { TextFormattingProvider } from "../contexts/TextFormattingContext";
import { SpeechProvider } from "../contexts/SpeechContext";

interface AppProvidersProps {
    children: React.ReactNode;
}

const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
    return (
        <DatabaseProvider>
            <DataProvider>
                <IconProvider>
                    <ThemeProvider>
                        <TextFormattingProvider>
                            <SpeechProvider>{children}</SpeechProvider>
                        </TextFormattingProvider>
                    </ThemeProvider>
                </IconProvider>
            </DataProvider>
        </DatabaseProvider>
    );
};

export default AppProviders;
