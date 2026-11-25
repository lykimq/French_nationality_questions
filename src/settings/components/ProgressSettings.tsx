import React from "react";
import { useTheme } from "../../shared/contexts/ThemeContext";
import SettingItem from "./SettingItem";
import CollapsibleSection from "./CollapsibleSection";
import { showConfirmationAlert, showSimpleAlert } from "../../shared/utils";
import { clearCloudSpeechCache } from "../../shared/services/cloudSpeechService";

const ProgressSettings: React.FC = () => {
    const { theme } = useTheme();

    const handleClearCache = () => {
        showConfirmationAlert({
            title: "Vider le cache",
            message:
                "Cela va supprimer les fichiers audio de lecture vocale enregistrés sur l'appareil. Continuer ?",
            confirmText: "Vider le cache",
            onConfirm: async () => {
                try {
                    await clearCloudSpeechCache();
                    showSimpleAlert({
                        title: "Cache vidé",
                        message: "Le cache a été vidé avec succès.",
                    });
                } catch (error) {
                    showSimpleAlert({
                        title: "Erreur",
                        message: "Impossible de vider le cache.",
                    });
                }
            },
        });
    };

    return (
        <CollapsibleSection
            title="Données et Cache"
            icon={theme.icons.analytics}
            iconColor={theme.colors.error}
        >
            <SettingItem
                title="Vider le cache"
                subtitle="Recharger les données depuis le serveur"
                icon="refresh-outline"
                iconColor={theme.colors.info}
                onPress={handleClearCache}
            />
        </CollapsibleSection>
    );
};

export default ProgressSettings;
