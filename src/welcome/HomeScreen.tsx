import React from "react";
import { StyleSheet, View, ScrollView, TouchableOpacity } from "react-native";
import GroupCard from "./GroupCard";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../types";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import {
    FormattedText,
    AppHeader,
    Icon3D,
    GlobalSearchBar,
} from "../shared/components";
import { sharedStyles } from "../shared/utils";
import { PERSONAL_GROUP } from "../shared/utils/questionGroups";

type HomeScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const HomeScreen = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const { theme } = useTheme();
    const { questionsData } = useData();
    const scrollRef = React.useRef<ScrollView>(null);
    const groupsSectionOffsetY = React.useRef(0);

    const groups = questionsData.groups;
    const chapterCount = groups.filter(
        (g) => g.id !== PERSONAL_GROUP.id
    ).length;
    const questionCount = groups.reduce(
        (sum, g) => sum + g.questions.length,
        0
    );

    const scrollToGroups = () => {
        if (groups.length === 0) return;
        const y = Math.max(0, groupsSectionOffsetY.current - 12);
        scrollRef.current?.scrollTo({ y, animated: true });
    };

    const navigateToGroup = (groupId: string) => {
        navigation.navigate("Group", { groupId });
    };

    const navigateToSearch = () => {
        navigation.navigate("QuestionSearch");
    };

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <AppHeader
                title="Mon Parcours"
                subtitle="Préparez votre entretien de naturalisation"
                showTricolore={true}
            />

            <ScrollView
                ref={scrollRef}
                style={[
                    styles.scrollView,
                    { backgroundColor: theme.colors.background },
                ]}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Global Search Bar */}
                <GlobalSearchBar onPress={navigateToSearch} />

                {/* Stats: programme scope */}
                <View
                    style={[
                        sharedStyles.premiumCard,
                        {
                            backgroundColor: theme.colors.card,
                            borderColor: theme.colors.border,
                            paddingVertical: 20,
                        },
                    ]}
                >
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <View
                                style={[
                                    styles.statIconContainer,
                                    {
                                        backgroundColor:
                                            theme.colors.primary + "15",
                                    },
                                ]}
                            >
                                <Icon3D
                                    name="school"
                                    size={24}
                                    color={theme.colors.primary}
                                    variant="gradient"
                                />
                            </View>
                            <FormattedText
                                style={[
                                    styles.statValue,
                                    { color: theme.colors.text },
                                ]}
                            >
                                {chapterCount}
                            </FormattedText>
                            <FormattedText
                                style={[
                                    styles.statLabel,
                                    { color: theme.colors.textSecondary },
                                ]}
                            >
                                Chapitres
                            </FormattedText>
                        </View>
                        <View
                            style={[
                                styles.statDivider,
                                { backgroundColor: theme.colors.border },
                            ]}
                        />
                        <View style={styles.statItem}>
                            <View
                                style={[
                                    styles.statIconContainer,
                                    { backgroundColor: "#4CAF5015" },
                                ]}
                            >
                                <Icon3D
                                    name="document-text"
                                    size={24}
                                    color="#4CAF50"
                                    variant="gradient"
                                />
                            </View>
                            <FormattedText
                                style={[
                                    styles.statValue,
                                    { color: theme.colors.text },
                                ]}
                            >
                                {questionCount}
                            </FormattedText>
                            <FormattedText
                                style={[
                                    styles.statLabel,
                                    { color: theme.colors.textSecondary },
                                ]}
                            >
                                Questions
                            </FormattedText>
                        </View>
                    </View>
                </View>


                <View
                    style={[
                        sharedStyles.spaceBetween,
                        { marginTop: 25, marginBottom: 15 },
                    ]}
                    onLayout={(e) => {
                        groupsSectionOffsetY.current = e.nativeEvent.layout.y;
                    }}
                >
                    <FormattedText
                        style={[
                            sharedStyles.sectionTitle,
                            { color: theme.colors.text, marginBottom: 0 },
                        ]}
                    >
                        Chapitres
                    </FormattedText>
                    {groups.length > 0 ? (
                        <TouchableOpacity
                            onPress={scrollToGroups}
                            accessibilityRole="button"
                            accessibilityLabel="Faire défiler jusqu'à la liste des chapitres"
                        >
                            <FormattedText
                                style={{
                                    color: theme.colors.primary,
                                    fontWeight: "500",
                                }}
                            >
                                Voir tout
                            </FormattedText>
                        </TouchableOpacity>
                    ) : null}
                </View>

                {groups.length > 0 ? (
                    <View style={styles.groupsGrid}>
                        {groups.map((group) => (
                            <GroupCard
                                key={group.id}
                                title={group.title}
                                description={group.description}
                                icon={group.icon}
                                count={group.questions.length}
                                onPress={() => navigateToGroup(group.id)}
                            />
                        ))}
                    </View>
                ) : (
                    <View style={styles.emptyContainer}>
                        <FormattedText
                            style={[
                                styles.emptyText,
                                { color: theme.colors.textMuted },
                            ]}
                        >
                            Chargement des chapitres...
                        </FormattedText>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    contentContainer: {
        flexGrow: 1,
        padding: 20,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 16,
        textAlign: "center",
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
    },
    statItem: {
        alignItems: "center",
        flex: 1,
    },
    statValue: {
        fontSize: 18,
        fontWeight: "bold",
        marginTop: 8,
    },
    statLabel: {
        fontSize: 12,
        marginTop: 2,
        textAlign: "center",
    },
    statDivider: {
        width: 1,
        height: 30,
        alignSelf: "center",
    },
    statIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    groupsGrid: {
        marginTop: 10,
        paddingBottom: 80, // Space for floating tab bar
    },
});

export default HomeScreen;
