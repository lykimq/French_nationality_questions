import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    FormattedText,
    Illustration,
    LightStatusBar,
} from "../shared/components";
import { ON_FILL, ON_FILL_MUTED, ON_FILL_SOFT } from "../theme/palette";

const BANNER_COLORS = ["#1F4E9E", "#12336B"] as const;
const ILLUSTRATION_COLORS = ["#5B8DE0", "#2E62B8"] as const;
const TITLE_SCALE = 1.4;

interface HomeBannerProps {
    questionCount: number;
    chapterCount: number;
}

const HomeBanner: React.FC<HomeBannerProps> = ({
    questionCount,
    chapterCount,
}) => (
    <LinearGradient
        colors={BANNER_COLORS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
    >
        <LightStatusBar />
        <SafeAreaView edges={["top"]}>
            <View style={styles.row}>
                <View style={styles.text}>
                    <FormattedText
                        scale={TITLE_SCALE}
                        style={[styles.title, { color: ON_FILL }]}
                    >
                        Mon Parcours
                    </FormattedText>
                    <FormattedText style={{ color: ON_FILL_MUTED }}>
                        Préparez votre entretien de naturalisation
                    </FormattedText>
                    <View style={styles.pills}>
                        <Pill label={`${questionCount} questions`} />
                        <Pill label={`${chapterCount} chapitres`} />
                    </View>
                </View>
                <Illustration
                    icon="flag"
                    colors={ILLUSTRATION_COLORS}
                    size={88}
                />
            </View>
        </SafeAreaView>
    </LinearGradient>
);

const Pill: React.FC<{ label: string }> = ({ label }) => (
    <View style={styles.pill}>
        <FormattedText style={{ color: ON_FILL, fontWeight: "600" }}>
            {label}
        </FormattedText>
    </View>
);

const styles = StyleSheet.create({
    banner: {
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingBottom: 20,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        paddingHorizontal: 20,
        paddingTop: 12,
    },
    text: {
        flex: 1,
        gap: 4,
    },
    title: {
        fontWeight: "800",
    },
    pills: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 8,
    },
    pill: {
        backgroundColor: ON_FILL_SOFT,
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
});

export default HomeBanner;
