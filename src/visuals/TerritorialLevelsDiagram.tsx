import React from "react";
import { StyleSheet, View } from "react-native";
import FigureBlock, {
    FigureArrow,
    FigureLine,
    FigureRoot,
} from "./FigureBlock";
import type { FigureProps } from "./types";

/** The State and the levels of local government. Every line comes from the livret answers. */
const TerritorialLevelsDiagram: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand}>
        <View style={styles.diagram}>
            <FigureBlock
                id="state"
                title="L'État"
                note="Représenté par les préfets de région et de département (ou les hauts commissaires dans certaines collectivités d'outre-mer)"
            />

            <FigureArrow label="décentralisation : transfère des compétences et des moyens" />

            <FigureBlock
                id="regions"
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
                title="Collectivités d'outre-mer"
                note="Un niveau de collectivités territoriales, avec les communes, les départements et les régions"
            />
        </View>
    </FigureRoot>
);

const styles = StyleSheet.create({
    diagram: {
        gap: 8,
    },
});

export default TerritorialLevelsDiagram;
