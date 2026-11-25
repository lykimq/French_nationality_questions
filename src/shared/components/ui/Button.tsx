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
    disabled?: boolean;
    /** Overrides the color of an enabled button, for use on a colored header. */
    color?: string;
    style?: StyleProp<ViewStyle>;
} & (
    | { variant: "ghost"; label: string }
    | { variant: "icon"; icon: React.ComponentProps<typeof Ionicons>["name"] }
);

const Button: React.FC<ButtonProps> = (props) => {
    const { theme } = useTheme();
    const { onPress, accessibilityLabel, disabled = false, style } = props;
    const defaultColor =
        props.variant === "icon" ? theme.colors.text : theme.colors.primary;
    const color = disabled
        ? theme.colors.textMuted
        : (props.color ?? defaultColor);

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled}
            style={[styles.base, style]}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled }}
        >
            {props.variant === "icon" ? (
                <Ionicons name={props.icon} size={ICON_SIZE} color={color} />
            ) : (
                <FormattedText style={{ color, fontWeight: "600" }}>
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
