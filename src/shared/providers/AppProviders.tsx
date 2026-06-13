import React, { useEffect } from "react";

import { DatabaseProvider } from "../contexts/DatabaseContext";
import { DataProvider } from "../contexts/DataContext";
import { IconProvider } from "../contexts/IconContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import { TextFormattingProvider } from "../contexts/TextFormattingContext";
import { SpeechProvider } from "../contexts/SpeechContext";
import { CivicExamProvider } from "../../test_civic/contexts/CivicExamContext";
import { MasteryProvider } from "../contexts/MasteryContext";
import { startCacheCleanup, stopCacheCleanup } from "../services/dataService";

interface AppProvidersProps {
    children: React.ReactNode;
}

const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
    useEffect(() => {
        startCacheCleanup();
        return () => {
            stopCacheCleanup();
        };
    }, []);

    return (
        <DatabaseProvider>
            <DataProvider>
                <IconProvider>
                    <ThemeProvider>
                        <TextFormattingProvider>
                            <SpeechProvider>
                                <CivicExamProvider>
                                    <MasteryProvider>{children}</MasteryProvider>
                                </CivicExamProvider>
                            </SpeechProvider>
                        </TextFormattingProvider>
                    </ThemeProvider>
                </IconProvider>
            </DataProvider>
        </DatabaseProvider>
    );
};

export default AppProviders;
