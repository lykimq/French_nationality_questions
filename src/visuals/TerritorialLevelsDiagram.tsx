import React from "react";
import { StyleSheet, View } from "react-native";
import FigureBlock, { FigureArrow, FigureLine } from "./FigureBlock";
import type { FigureProps } from "./types";

/** The State and the levels of local government. Every line comes from the livret answers. */
const TerritorialLevelsDiagram: React.FC<FigureProps> = ({ focus }) => (
    <View style={styles.diagram}>
        <FigureBlock
            id="state"
            focus={focus}
            title="L'État"
            note="Représenté par les préfets de région et de département (ou les hauts commissaires dans certaines collectivités d'outre-mer)"
        />

        <FigureArrow label="décentralisation : transfère des compétences et des moyens" />

        <FigureBlock
            id="regions"
            focus={focus}
            title="Régions : 18"
            note="13 en métropole et 5 en outre-mer, administrées par les conseils régionaux"
            lines={
                <FigureLine>
                    transports publics, développement économique, formation
                    professionnelle, lycées publics
                </FigureLine>
            }
        />

        <FigureBlock
            id="departments"
            focus={focus}
            title="Départements : 101"
            note="96 en métropole et 5 en outre-mer, administrés par les conseils départementaux"
            lines={
                <>
                    <FigureLine>
                        collèges publics, action sociale, routes
                        départementales, protection de l'enfance, aide aux
                        personnes âgées
                    </FigureLine>
                    <FigureLine>
                        le plus récent : Mayotte, créé en 2011
                    </FigureLine>
                </>
            }
        />

        <FigureBlock
            id="communes"
            focus={focus}
            title="Communes : 34 875"
            note="Au 1er janvier 2025. Un maire et un conseil municipal élu pour six ans"
            lines={
                <>
                    <FigureLine>
                        écoles primaires publiques, activités sportives et
                        culturelles, routes communales
                    </FigureLine>
                    <FigureLine>
                        état civil : naissances, mariages et décès
                    </FigureLine>
                </>
            }
        />

        <FigureBlock
            id="intercommunalities"
            focus={focus}
            title="Intercommunalités"
            note="Regroupements de communes (communautés de communes, métropoles…)"
            lines={
                <FigureLine>
                    eau, assainissement, déchets, transports urbains…
                </FigureLine>
            }
        />

        <FigureBlock
            id="overseas"
            focus={focus}
            title="Collectivités d'outre-mer"
            note="Un niveau de collectivités territoriales, avec les communes, les départements et les régions"
        />
    </View>
);

const styles = StyleSheet.create({
    diagram: {
        gap: 8,
    },
});

export default TerritorialLevelsDiagram;
