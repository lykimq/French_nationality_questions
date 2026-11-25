import React from "react";
import { StyleSheet, View } from "react-native";
import FigureBlock, { FigureLine, FigureRoot } from "./FigureBlock";
import type { FigureProps } from "./types";

/** The overseas territories of France. Every line comes from the livret answers. */
const OverseasFigure: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand}>
        <View style={styles.figure}>
            <FigureBlock
                id="total"
                title="12 territoires d'outre-mer"
                note="Situés en dehors de la France métropolitaine"
            >
                <FigureBlock
                    id="departmentsRegions"
                    title="5 départements et régions"
                    lines={
                        <>
                            <FigureLine>la Guadeloupe</FigureLine>
                            <FigureLine>la Martinique</FigureLine>
                            <FigureLine>Mayotte</FigureLine>
                            <FigureLine>la Guyane</FigureLine>
                            <FigureLine>La Réunion</FigureLine>
                        </>
                    }
                />
                <FigureBlock
                    id="specialStatus"
                    title="7 collectivités d'outre-mer à statut particulier"
                    lines={
                        <>
                            <FigureLine>la Nouvelle-Calédonie</FigureLine>
                            <FigureLine>la Polynésie française</FigureLine>
                            <FigureLine>Saint-Martin</FigureLine>
                            <FigureLine>Saint-Barthélemy</FigureLine>
                            <FigureLine>Saint-Pierre-et-Miquelon</FigureLine>
                            <FigureLine>
                                les Terres australes et antarctiques françaises
                            </FigureLine>
                            <FigureLine>Wallis-et-Futuna</FigureLine>
                        </>
                    }
                />
            </FigureBlock>
            <FigureBlock
                id="antilles"
                title="Les Antilles françaises"
                lines={
                    <>
                        <FigureLine>la Martinique</FigureLine>
                        <FigureLine>la Guadeloupe</FigureLine>
                        <FigureLine>Saint-Martin</FigureLine>
                        <FigureLine>Saint-Barthélemy</FigureLine>
                    </>
                }
            />
        </View>
    </FigureRoot>
);

const styles = StyleSheet.create({
    figure: {
        gap: 8,
    },
});

export default OverseasFigure;
