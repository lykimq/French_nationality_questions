import React from "react";
import { StyleSheet, View } from "react-native";
import FigureBlock, { FigureArrow, FigureLine } from "./FigureBlock";
import type { FigureProps } from "./types";

/** The three powers and who holds and elects them. Every line comes from the livret answers. */
const InstitutionsDiagram: React.FC<FigureProps> = ({ focus }) => (
    <View style={styles.diagram}>
        <FigureBlock
            id="citizens"
            focus={focus}
            title="Les citoyens élisent directement"
            lines={
                <>
                    <FigureLine>le Président de la République</FigureLine>
                    <FigureLine>
                        les députés de l'Assemblée nationale
                    </FigureLine>
                    <FigureLine>
                        les conseillers régionaux et départementaux
                    </FigureLine>
                    <FigureLine>
                        le maire et les conseillers municipaux
                    </FigureLine>
                </>
            }
        />

        <FigureArrow />

        <FigureBlock
            id="legislative"
            focus={focus}
            title="Pouvoir législatif : le Parlement"
            note="Élaborer et voter les lois, contrôler le Gouvernement"
        >
            <FigureBlock
                id="deputies"
                focus={focus}
                title="Assemblée nationale : 577 députés"
                lines={
                    <>
                        <FigureLine>suffrage universel direct</FigureLine>
                        <FigureLine>
                            tous les cinq ans (élections législatives)
                        </FigureLine>
                    </>
                }
            />
            <FigureBlock
                id="senate"
                focus={focus}
                title="Sénat : 348 sénateurs"
                lines={
                    <>
                        <FigureLine>
                            suffrage universel indirect, six ans
                        </FigureLine>
                        <FigureLine>
                            élus par les régions, les départements et les
                            communes
                        </FigureLine>
                    </>
                }
            />
        </FigureBlock>

        <FigureArrow />

        <FigureBlock
            id="executive"
            focus={focus}
            title="Pouvoir exécutif"
            note="Définir la politique de la Nation et mettre en œuvre les lois"
        >
            <FigureBlock
                id="president"
                focus={focus}
                title="Président de la République"
                note="Chef de l'État et des armées"
                lines={
                    <FigureLine>
                        suffrage universel direct, cinq ans, renouvelable une
                        fois
                    </FigureLine>
                }
            />
            <FigureArrow label="nomme" />
            <FigureBlock
                id="primeMinister"
                focus={focus}
                title="Premier ministre"
                note="Dirige l'action du Gouvernement"
            />
            <FigureBlock
                id="ministers"
                focus={focus}
                title="Ministres"
                lines={
                    <>
                        <FigureLine>
                            nommés par le Président, sur proposition du Premier
                            ministre
                        </FigureLine>
                        <FigureLine>
                            issus de la majorité aux élections législatives
                        </FigureLine>
                    </>
                }
            />
        </FigureBlock>

        <FigureArrow />

        <FigureBlock
            id="judicial"
            focus={focus}
            title="Pouvoir judiciaire : les juges"
            note="Rendre la justice"
            lines={
                <>
                    <FigureLine>
                        litiges entre particuliers ou entreprises, et entre
                        citoyens et administration
                    </FigureLine>
                    <FigureLine>
                        infractions : peines prévues par la loi (emprisonnement,
                        amende)
                    </FigureLine>
                </>
            }
        />

        <FigureBlock
            id="constitutionalCouncil"
            focus={focus}
            title="Conseil constitutionnel"
            lines={
                <>
                    <FigureLine>
                        veille à la conformité des lois avec la Constitution
                    </FigureLine>
                    <FigureLine>
                        contrôle la régularité des élections nationales
                    </FigureLine>
                </>
            }
        />
    </View>
);

const styles = StyleSheet.create({
    diagram: {
        gap: 4,
    },
});

export default InstitutionsDiagram;
