import type { ImageSourcePropType } from "react-native";

/**
 * Maps image paths to local requires (static requires, offline access).
 */
export const LOCAL_IMAGE_MAP: Record<string, ImageSourcePropType> = {
    "pics/card.png": require("../../data/knowledge/pics/card.png"),
    "pics/chart_ecole.png": require("../../data/knowledge/pics/chart_ecole.png"),
    "pics/child.png": require("../../data/knowledge/pics/child.png"),
    "pics/earth.png": require("../../data/knowledge/pics/earth.png"),
    "pics/euro.png": require("../../data/knowledge/pics/euro.png"),
    "pics/food.png": require("../../data/knowledge/pics/food.png"),
    "pics/judiciaire.png": require("../../data/knowledge/pics/judiciaire.png"),
    "pics/lecole.png": require("../../data/knowledge/pics/lecole.png"),
    "pics/parcours_dune_loi.png": require("../../data/knowledge/pics/parcours_dune_loi.png"),
    "pics/parent.png": require("../../data/knowledge/pics/parent.png"),
    "pics/politiques.png": require("../../data/knowledge/pics/politiques.png"),
    "pics/porte.png": require("../../data/knowledge/pics/porte.png"),
    "pics/region.png": require("../../data/knowledge/pics/region.png"),
    "pics/regime_1789_1958.png": require("../../data/knowledge/pics/regime_1789_1958.png"),
    "pics/Construction_de_la_France_Chronologie.png": require("../../data/knowledge/pics/Construction_de_la_France_Chronologie.png"),
    "pics/territories.png": require("../../data/knowledge/pics/territories.png"),
    "pics/urgence_number.png": require("../../data/knowledge/pics/urgence_number.png"),
};
