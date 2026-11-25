import React from "react";
import {
    StyleSheet,
    TouchableOpacity,
    StyleProp,
    ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import FormattedText from "../FormattedText";

const MIN_TOUCH_SIZE = 44;
const ICON_SIZE = 24;

type ButtonProps = {
    onPress: () => void;
    accessibilityLabel: string;
    style?: StyleProp<ViewStyle>;
} & (
    | { variant: "ghost"; label: string }
    | { variant: "icon"; icon: React.ComponentProps<typeof Ionicons>["name"] }
);

const Button: React.FC<ButtonProps> = (props) => {
    const { theme } = useTheme();
    const { onPress, accessibilityLabel, style } = props;

    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.base, style]}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
        >
            {props.variant === "icon" ? (
                <Ionicons
                    name={props.icon}
                    size={ICON_SIZE}
                    color={theme.colors.text}
                />
            ) : (
                <FormattedText
                    style={{ color: theme.colors.primary, fontWeight: "600" }}
                >
                    {props.label}
                </FormattedText>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    base: {
        minHeight: MIN_TOUCH_SIZE,
        minWidth: MIN_TOUCH_SIZE,
        alignItems: "center",
        justifyContent: "center",
    },
});

export default Button;
