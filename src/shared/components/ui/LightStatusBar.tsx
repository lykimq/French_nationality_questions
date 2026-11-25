import React from "react";
import { StatusBar } from "expo-status-bar";
import { useIsFocused } from "@react-navigation/native";

/** Light status bar icons while the screen is in front, for dark colored headers. */
const LightStatusBar: React.FC = () =>
    useIsFocused() ? <StatusBar style="light" /> : null;

export default LightStatusBar;
