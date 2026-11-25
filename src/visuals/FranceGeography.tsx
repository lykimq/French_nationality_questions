import React from "react";
import { FigureBlockList, FigureRoot, type BlockItem } from "./FigureBlock";
import type { FigureProps } from "./types";

/** France in lists: size, borders, seas, mountains, rivers, cities, prefectures. Every line comes from the livret answers. */
const PLACES: readonly BlockItem[] = [
    {
        id: "overview",
        title: "68,6 millions d'habitants en 2025",
        note: "Un territoire de 675 000 km², en métropole et outre-mer",
    },
    {
        id: "borders",
        title: "Frontières terrestres de la métropole : 8 pays",
        lines: [
            "l'Allemagne",
            "Andorre",
            "la Belgique",
            "l'Espagne",
            "l'Italie",
            "le Luxembourg",
            "Monaco",
            "la Suisse",
        ],
    },
    {
        id: "seas",
        title: "Côtes de la métropole : 5 500 km",
        lines: [
            "la Manche, entre la France et l'Angleterre",
            "la mer du Nord",
            "l'océan Atlantique",
            "la mer Méditerranée",
        ],
    },
    {
        id: "mountains",
        title: "Montagnes",
        lines: [
            "les Alpes : séparent notamment la France de l'Italie, réputées pour leurs stations de ski",
            "les Pyrénées : entre la France et l'Espagne",
            "le Massif central, le Jura et les Vosges",
        ],
    },
    {
        id: "rivers",
        title: "Fleuves",
        lines: [
            "la Loire : le plus long fleuve français, connue pour ses paysages naturels et ses châteaux",
            "la Seine : traverse Paris",
            "la Garonne : traverse Toulouse (chef-lieu de l'Occitanie) et Bordeaux (chef-lieu de la Nouvelle-Aquitaine)",
            "le Rhône : traverse Lyon, chef-lieu de la région Auvergne-Rhône-Alpes",
            "le Rhin : délimite en partie la frontière entre la France et l'Allemagne",
        ],
    },
    {
        id: "cities",
        title: "Plus grandes villes (au 1er janvier 2025)",
        lines: [
            "Paris, Lyon, Lille, Marseille, Toulouse, Bordeaux, Nantes, Nice et Strasbourg",
        ],
    },
    {
        id: "prefectures",
        title: "Préfectures des 13 régions de la métropole",
        lines: [
            "Lille (Hauts-de-France)",
            "Rouen (Normandie)",
            "Rennes (Bretagne)",
            "Nantes (Pays-de-la-Loire)",
            "Orléans (Centre-Val de Loire)",
            "Paris (Île-de-France)",
            "Strasbourg (Grand-Est)",
            "Dijon (Bourgogne-Franche-Comté)",
            "Bordeaux (Nouvelle-Aquitaine)",
            "Lyon (Auvergne-Rhône-Alpes)",
            "Toulouse (Occitanie)",
            "Marseille (Provence-Alpes-Côte-d'Azur)",
            "Ajaccio (Corse)",
        ],
    },
    {
        id: "agriculture",
        title: "Agriculture : environ la moitié du territoire",
        lines: [
            "le bassin parisien : le blé et la betterave",
            "la Bretagne et l'Ouest : les vaches laitières et les porcs",
            "le Sud-Ouest : l'élevage et le maïs",
            "le Sud-Est : les fruits, les légumes et le vin",
            "vignobles célèbres : la Bourgogne, la Champagne, le Languedoc et le terroir de Bordeaux",
        ],
    },
];

const FranceGeography: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand} idleDetails={false}>
        <FigureBlockList items={PLACES} />
    </FigureRoot>
);

export default FranceGeography;
