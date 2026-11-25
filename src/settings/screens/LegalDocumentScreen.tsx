import React from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { ScreenHeader } from "../../shared/components";
import { sharedStyles } from "../../shared/utils";
import { PrivacyPolicy, TermsOfService } from "../../shared/constants";

type LegalDocumentType = "privacy" | "terms";

interface LegalDocumentScreenRouteParams {
    type: LegalDocumentType;
}

const DOCUMENT_TITLES = {
    privacy: "Politique de Confidentialité",
    terms: "Conditions d'Utilisation",
} as const;

type SettingsStackParamList = {
    Settings: undefined;
    LegalDocument: { type: "privacy" | "terms" };
};

const LegalDocumentScreen: React.FC = () => {
    const route = useRoute();
    const navigation =
        useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
    const { theme } = useTheme();

    const { type } = (route.params as LegalDocumentScreenRouteParams) || {
        type: "privacy",
    };
    const title = DOCUMENT_TITLES[type];

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <ScreenHeader title={title} onBack={() => navigation.goBack()} />

            <ScrollView
                style={[
                    styles.scrollView,
                    { backgroundColor: theme.colors.background },
                ]}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
            >
                <View
                    style={[
                        styles.contentContainer,
                        { backgroundColor: theme.colors.card },
                    ]}
                >
                    {type === "privacy" ? (
                        <PrivacyPolicy theme={theme} />
                    ) : (
                        <TermsOfService theme={theme} />
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: sharedStyles.container,
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
    },
    contentContainer: {
        padding: 20,
        borderRadius: 12,
        ...sharedStyles.mediumShadow,
    },
});

export default LegalDocumentScreen;
