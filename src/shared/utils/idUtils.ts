import { Alert } from "react-native";

interface SimpleAlertOptions {
    title: string;
    message: string;
    buttonText?: string;
    onPress?: () => void;
}

export const showSimpleAlert = ({
    title,
    message,
    buttonText = "OK",
    onPress,
}: SimpleAlertOptions) => {
    Alert.alert(title, message, [
        {
            text: buttonText,
            style: "default",
            onPress,
        },
    ]);
};
