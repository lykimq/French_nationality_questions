import { StyleSheet, View, ScrollView } from "react-native";
import { useTheme } from "../shared/contexts/ThemeContext";
import { useRatingPrompt } from "../shared/hooks";
import { ScreenHeader } from "../shared/components";

import ThemeSettings from "./components/ThemeSettings";
import TextSettings from "./components/TextSettings";
import VoiceSettings from "./components/VoiceSettings";
import AppInfoSettings from "./components/AppInfoSettings";
import SettingsSection from "./components/SettingsSection";
import { SECTION_COLORS } from "./sectionColors";

const SettingsScreen = () => {
    const { theme } = useTheme();
    const { openRatingModal } = useRatingPrompt();

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <ScreenHeader title="Paramètres" />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <SettingsSection
                    title="Affichage"
                    icon="contrast"
                    color={SECTION_COLORS.display}
                >
                    <ThemeSettings />
                </SettingsSection>

                <SettingsSection
                    title="Texte"
                    icon="text"
                    color={SECTION_COLORS.text}
                >
                    <TextSettings />
                </SettingsSection>

                <VoiceSettings />

                <SettingsSection
                    title="À propos"
                    icon="information-circle"
                    color={SECTION_COLORS.about}
                >
                    <AppInfoSettings onRateApp={openRatingModal} />
                </SettingsSection>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 24,
    },
});

export default SettingsScreen;
