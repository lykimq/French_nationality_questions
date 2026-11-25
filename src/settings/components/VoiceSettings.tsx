import React from "react";
import { StyleSheet, Switch, View } from "react-native";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { useSpeech } from "../../shared/contexts/SpeechContext";
import { FormattedText } from "../../shared/components";
import SettingsSection from "./SettingsSection";
import { SECTION_COLORS } from "../sectionColors";

const VoiceSettings: React.FC = () => {
    const { theme } = useTheme();
    const { settings, isCloudSpeechEnabled, setSpeechEngine } = useSpeech();

    if (!isCloudSpeechEnabled) return null;

    return (
        <SettingsSection
            title="Voix"
            icon="volume-high"
            color={SECTION_COLORS.voice}
        >
            <View style={styles.row}>
                <View style={styles.text}>
                    <FormattedText style={{ color: theme.colors.text }}>
                        Voix naturelle (Google)
                    </FormattedText>
                    <FormattedText style={{ color: theme.colors.textMuted }}>
                        Nécessite Internet. Sinon, la voix du téléphone est
                        utilisée.
                    </FormattedText>
                </View>
                <Switch
                    value={settings.speechEngine === "cloud"}
                    onValueChange={(enabled) =>
                        setSpeechEngine(enabled ? "cloud" : "device")
                    }
                    trackColor={{
                        false: theme.colors.switchTrack,
                        true: theme.colors.primary,
                    }}
                    thumbColor={theme.colors.switchThumb}
                />
            </View>
        </SettingsSection>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    text: {
        flex: 1,
    },
});

export default VoiceSettings;
