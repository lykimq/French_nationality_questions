import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import FormattedText from "../FormattedText";

interface SegmentedControlProps<T extends string> {
    options: readonly { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
}

const SegmentedControl = <T extends string>({
    options,
    value,
    onChange,
}: SegmentedControlProps<T>) => {
    const { theme } = useTheme();

    return (
        <View style={[styles.track, { backgroundColor: theme.colors.divider }]}>
            {options.map((option) => {
                const selected = option.value === value;
                return (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.segment,
                            selected && {
                                backgroundColor: theme.colors.primary,
                            },
                        ]}
                        onPress={() => onChange(option.value)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                    >
                        <FormattedText
                            style={{
                                color: selected
                                    ? theme.colors.buttonText
                                    : theme.colors.textSecondary,
                                fontWeight: selected ? "600" : "400",
                            }}
                        >
                            {option.label}
                        </FormattedText>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    track: {
        flexDirection: "row",
        borderRadius: 10,
        padding: 3,
    },
    segment: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 8,
        borderRadius: 8,
    },
});

export default SegmentedControl;
