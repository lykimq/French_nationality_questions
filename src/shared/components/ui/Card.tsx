import React from "react";
import {
    Pressable,
    StyleSheet,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import { useTheme } from "../../contexts/ThemeContext";

type CardProps = {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
} & (
    | { onPress: () => void; accessibilityLabel: string }
    | { onPress?: undefined; accessibilityLabel?: undefined }
);

const Card: React.FC<CardProps> = ({
    children,
    onPress,
    accessibilityLabel,
    style,
}) => {
    const { theme } = useTheme();
    const cardStyle = [
        styles.card,
        {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
        },
        style,
    ];

    if (!onPress) {
        return <View style={cardStyle}>{children}</View>;
    }
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
        >
            {children}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
        padding: 16,
    },
    pressed: {
        opacity: 0.7,
    },
});

export default Card;
