import React from "react";
import { StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import HomeStack from "./HomeStack";
import SearchScreen from "../search/SearchScreen";
import SettingsStack from "./SettingsStack";
import { DataLoadingScreen } from "../shared/components";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import { useIcons } from "../shared/contexts/IconContext";
import type { TabBarIconProps } from "../types";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

const Tab = createBottomTabNavigator();

const tabLabels = {
    home: "Accueil",
    search: "Rechercher",
    settings: "Paramètres",
};

const AppTabs = () => {
    const { isDataLoading, dataLoadingError } = useData();
    const { theme } = useTheme();
    const { getIconName } = useIcons();

    if (isDataLoading || dataLoadingError) {
        return (
            <DataLoadingScreen
                error={dataLoadingError}
                isLoading={isDataLoading}
            />
        );
    }

    const renderTabIcon = (
        iconKey: "home" | "search" | "settings",
        color: string
    ) => (
        <Ionicons
            name={getIconName(iconKey) as IoniconName}
            size={22}
            color={color}
        />
    );

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.textMuted,
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: "500",
                    marginTop: 2,
                },
                tabBarStyle: {
                    backgroundColor: theme.colors.card,
                    borderTopColor: theme.colors.border,
                    borderTopWidth: StyleSheet.hairlineWidth,
                },
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeStack}
                options={{
                    title: tabLabels.home,
                    tabBarIcon: ({ color }: TabBarIconProps) =>
                        renderTabIcon("home", color),
                }}
            />
            <Tab.Screen
                name="SearchTab"
                component={SearchScreen}
                options={{
                    title: tabLabels.search,
                    lazy: true,
                    tabBarIcon: ({ color }: TabBarIconProps) =>
                        renderTabIcon("search", color),
                }}
            />
            <Tab.Screen
                name="SettingsTab"
                component={SettingsStack}
                options={{
                    title: tabLabels.settings,
                    tabBarIcon: ({ color }: TabBarIconProps) =>
                        renderTabIcon("settings", color),
                }}
            />
        </Tab.Navigator>
    );
};

export default AppTabs;
