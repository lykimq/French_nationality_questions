import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../welcome/HomeScreen";
import GroupQuestionsScreen from "../welcome/GroupQuestionsScreen";
import GroupScreen from "../welcome/GroupScreen";
import QuestionSearchScreen from "../welcome/QuestionSearchScreen";
import { useTheme } from "../shared/contexts/ThemeContext";

const Stack = createNativeStackNavigator();

const HomeStack = () => {
    const { theme } = useTheme();

    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: theme.colors.background },
            }}
        >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Group" component={GroupScreen} />
            <Stack.Screen
                name="GroupQuestions"
                component={GroupQuestionsScreen}
            />
            <Stack.Screen
                name="QuestionSearch"
                component={QuestionSearchScreen}
            />
        </Stack.Navigator>
    );
};

export default HomeStack;
