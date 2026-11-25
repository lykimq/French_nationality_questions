import React from "react";
import { StyleSheet, View } from "react-native";
import FigureBlock, { FigureLine, FigureRoot } from "./FigureBlock";
import { FrenchFlag } from "./flags";
import type { FigureProps } from "./types";

/** The symbols of the Republic. Every line comes from the livret answers. */
const SymbolsFigure: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand}>
        <View style={styles.figure}>
            <FigureBlock
                id="motto"
                title="Liberté, égalité, fraternité"
                note="La devise de la République, inscrite sur le fronton des bâtiments publics (préfectures, mairies...)"
            >
                <FigureBlock
                    id="liberty"
                    title="Liberté"
                    lines={
                        <>
                            <FigureLine>
                                libres dans ses choix, ses opinions, sa manière
                                de penser, de s'exprimer et de vivre
                            </FigureLine>
                            <FigureLine>
                                article 4 de la Déclaration de 1789 : pouvoir
                                faire tout ce qui ne nuit pas à autrui
                            </FigureLine>
                        </>
                    }
                />
                <FigureBlock
                    id="equality"
                    title="Égalité"
                    lines={
                        <>
                            <FigureLine>
                                article 1er de la Constitution de 1958
                            </FigureLine>
                            <FigureLine>
                                mêmes droits quel que soit le sexe, l'origine,
                                la religion, les opinions ou l'orientation
                                sexuelle
                            </FigureLine>
                            <FigureLine>
                                égalité entre les femmes et les hommes dans le
                                préambule de la Constitution depuis 1946
                            </FigureLine>
                        </>
                    }
                />
                <FigureBlock
                    id="fraternity"
                    title="Fraternité"
                    lines={
                        <FigureLine>
                            contribue à la réduction des inégalités, notamment
                            sociales
                        </FigureLine>
                    }
                />
            </FigureBlock>

            <FigureBlock
                id="flag"
                title="Drapeau tricolore : bleu, blanc, rouge"
                note="Créé pendant la Révolution, drapeau officiel depuis 1794, sauf pendant la Restauration (1814-1830)"
                lines={<FrenchFlag />}
            />

            <FigureBlock
                id="marianne"
                title="Marianne"
                note="Une femme portant un bonnet phrygien (symbole de la liberté), symbole de la République"
                lines={
                    <FigureLine>
                        sa statue, placée dans toutes les mairies, rappelle la
                        Révolution française
                    </FigureLine>
                }
            />

            <FigureBlock
                id="rooster"
                title="Le coq"
                note="La fierté, le courage et la vigilance"
                lines={
                    <FigureLine>
                        pas de statut officiel selon la Constitution, mais
                        largement reconnu comme symbole national
                    </FigureLine>
                }
            />

            <FigureBlock
                id="anthem"
                title="La Marseillaise"
                note="Hymne national, écrit en 1792 par Rouget de Lisle"
                lines={
                    <>
                        <FigureLine>
                            premiers vers : « Allons enfants de la Patrie, le
                            jour de gloire est arrivé ! »
                        </FigureLine>
                        <FigureLine>
                            refrain : « Aux armes, citoyens, formez vos
                            bataillons, marchons, marchons ! Qu'un sang impur
                            abreuve nos sillons ! »
                        </FigureLine>
                    </>
                }
            />

            <FigureBlock
                id="nationalDay"
                title="14 juillet : fête nationale"
                note="Depuis 1880"
                lines={
                    <>
                        <FigureLine>
                            14 juillet 1789 : la prise de la Bastille
                        </FigureLine>
                        <FigureLine>
                            14 juillet 1790 : la Fête de la Fédération
                        </FigureLine>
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

export default SymbolsFigure;
