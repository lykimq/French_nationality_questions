import React from "react";

import { DatabaseProvider } from "../contexts/DatabaseContext";
import { DataProvider } from "../contexts/DataContext";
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
                <ThemeProvider>
                    <TextFormattingProvider>
                        <SpeechProvider>{children}</SpeechProvider>
                    </TextFormattingProvider>
                </ThemeProvider>
            </DataProvider>
        </DatabaseProvider>
    );
};

export default AppProviders;
