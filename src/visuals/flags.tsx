import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const FLAG_WIDTH = 180;
const FLAG_HEIGHT = 120;
const FRENCH_BLUE = "#002395";
const FRENCH_WHITE = "#FFFFFF";
const FRENCH_RED = "#ED2939";
const EU_BLUE = "#003399";
const EU_GOLD = "#FFCC00";
const STAR_COUNT = 12;
const STAR_RING_RADIUS = 40;
const STAR_SIZE = 18;

/** The French flag: three equal vertical bands, blue, white, red. */
export const FrenchFlag: React.FC = () => (
    <View
        style={styles.flag}
        accessibilityLabel="Drapeau français : bleu, blanc, rouge"
    >
        <View style={[styles.band, { backgroundColor: FRENCH_BLUE }]} />
        <View
            style={[
                styles.band,
                { backgroundColor: FRENCH_WHITE, borderColor: "#CCCCCC" },
            ]}
        />
        <View style={[styles.band, { backgroundColor: FRENCH_RED }]} />
    </View>
);

/** The European flag: a ring of 12 gold stars on blue. */
export const EuropeanFlag: React.FC = () => (
    <View
        style={[styles.flag, styles.euFlag]}
        accessibilityLabel="Drapeau européen : 12 étoiles dorées en cercle sur fond bleu"
    >
        {Array.from({ length: STAR_COUNT }, (_, index) => {
            const angle = (index * 2 * Math.PI) / STAR_COUNT;
            return (
                <Ionicons
                    key={index}
                    name="star"
                    size={STAR_SIZE}
                    color={EU_GOLD}
                    style={{
                        position: "absolute",
                        left:
                            FLAG_WIDTH / 2 +
                            STAR_RING_RADIUS * Math.sin(angle) -
                            STAR_SIZE / 2,
                        top:
                            FLAG_HEIGHT / 2 -
                            STAR_RING_RADIUS * Math.cos(angle) -
                            STAR_SIZE / 2,
                    }}
                />
            );
        })}
    </View>
);

const styles = StyleSheet.create({
    flag: {
        width: FLAG_WIDTH,
        height: FLAG_HEIGHT,
        flexDirection: "row",
        alignSelf: "center",
        borderRadius: 4,
        overflow: "hidden",
        marginVertical: 8,
    },
    band: {
        flex: 1,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "transparent",
    },
    euFlag: {
        backgroundColor: EU_BLUE,
    },
});
