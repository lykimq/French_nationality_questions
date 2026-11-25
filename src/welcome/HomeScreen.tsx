import React from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import GroupCard from "./GroupCard";
import HomeBanner from "./HomeBanner";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../types";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import { FormattedText, GlobalSearchBar } from "../shared/components";

type HomeScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const HomeScreen = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const { theme } = useTheme();
    const { questionsData } = useData();

    const groups = questionsData.groups;
    const questionCount = groups.reduce(
        (sum, g) => sum + g.questions.length,
        0
    );

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <ScrollView showsVerticalScrollIndicator={false}>
                <HomeBanner
                    questionCount={questionCount}
                    chapterCount={groups.length}
                />

                <View style={styles.contentContainer}>
                    <GlobalSearchBar
                        onPress={() => navigation.navigate("QuestionSearch")}
                    />

                    {groups.length > 0 ? (
                        groups.map((group) => (
                            <GroupCard
                                key={group.id}
                                title={group.title}
                                description={group.description}
                                groupId={group.id}
                                count={group.questions.length}
                                onPress={() =>
                                    navigation.navigate("Group", {
                                        groupId: group.id,
                                    })
                                }
                            />
                        ))
                    ) : (
                        <FormattedText
                            style={[
                                styles.empty,
                                { color: theme.colors.textMuted },
                            ]}
                        >
                            Aucun chapitre disponible.
                        </FormattedText>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 24,
    },
    empty: {
        textAlign: "center",
        paddingVertical: 40,
    },
});

export default HomeScreen;
