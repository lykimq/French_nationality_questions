# 🏗️ Project Architecture

Welcome to the technical blueprint of the **Naturalisation Test Civique** application. This document outlines the system design, data flow, and component relationships that power our mobile experience.

---

## 🗺️ High-Level Navigation

The application uses a nested navigation strategy. The root is a **Bottom Tab Navigator** that hosts specialized **Stack Navigators** for each major feature area.

```mermaid
%%{init: {'theme': 'neutral'}}%%
graph TD
    %% Global Root
    App[App.tsx] --> Providers[AppProviders]
    Providers --> Nav[AppNavigator]
    Nav --> Tabs[AppTabs]

    %% Main Tabs
    subgraph TabsSection [Bottom Tab Navigation]
        Tabs --> HomeTab[Accueil]
        Tabs --> SearchTab[Rechercher]
        Tabs --> SettingsTab[Paramètres]
    end

    %% Nested Stacks
    HomeTab --> HomeStack[HomeStack]
    SettingsTab --> SettingsStack[SettingsStack]

    %% Key Screens
    HomeStack --> HomeScreen[HomeScreen]
    HomeStack --> GroupScreen[Group]
    GroupScreen --> GroupQuestions[GroupQuestions]
```

---

## 🧬 Core Structure & Organization

We follow a modular directory structure to keep the codebase maintainable and scalable.

| Directory      | Purpose                                                               |
| :------------- | :-------------------------------------------------------------------- |
| `src/config`   | Global settings for Firebase, App Check and Sentry.                   |
| `src/shared`   | The foundation: reusable UI, global contexts, hooks, and services.    |
| `src/database` | SQLite schema, the seed that fills it, and the read queries.          |
| `src/theme`    | The light and dark palettes, and the color and icon of each chapter.  |
| `src/visuals`  | The figures shown under some answers, and which question shows which. |
| `src/data`     | JSON question files the seed reads: livret 2026 and vie personnelle.  |

---

## 💾 Data Architecture & State Management

Our state management is handled through a hierarchy of **React Context Providers**, ensuring data is available where needed without "prop drilling."

### Provider Hierarchy

1.  **DatabaseProvider**: Opens and seeds the SQLite database.
2.  **DataProvider**: Reads questions from SQLite and exposes them to the app.
3.  **ThemeProvider**: Handles the appearance (light, dark, or the device setting).
4.  **TextFormattingProvider**: Holds the text size and line spacing, which the text component `FormattedText` applies to all text.
5.  **SpeechProvider**: Reads questions and answers aloud with the device voice or, when Firebase is configured, the Google cloud voice (needs Internet).

### Data Flow Pipeline

Questions come only from the on-device SQLite database. On first start, after a schema upgrade that rebuilds the tables, or when `SEED_VERSION` in `src/database/seed/statements.ts` is higher than the stored seed version, the app replaces all content tables from the bundled JSON files. `DataContext` waits until the database is open and seeded, and shows the database error if one occurs.

```mermaid
%%{init: {'theme': 'neutral'}}%%
graph LR
    subgraph Sources [Data Sources]
        JSON[(Bundled JSON)]
    end

    subgraph Logic [Database Layer]
        Seed[Seed]
        DB[(SQLite)]
    end

    subgraph State [State Management]
        Context[DataContext]
        Async[AsyncStorage]
    end

    JSON --> Seed
    Seed --> DB
    DB --> Context
    Context --> UI[Screens & Components]
    UI <--> Async
```

---

## 🎯 Key Features: Deep Dive

### 1. Search & Indexing (`src/search`)

One screen serves the Search tab, and the search bar on Home opens the same screen. It normalizes French accents and special characters, searches questions and answers together, and can be limited to one chapter. It shows at most 50 results. The screen is in `src/search`, the hook in `src/shared/hooks/useQuestionSearch.ts` and the matching in `src/shared/utils/searchQuestions.ts`.

### 2. Figures (`src/visuals`)

A figure is a diagram built from labeled blocks. `src/data/knowledge/visuals.json` maps a question id to a figure and to the parts of it that the question asks about (`focus`). `QuestionCard` shows the figure under the answer through `VisualFigure`, and a tap opens it full screen. In a figure, a highlighted block takes the chapter color and shows its detail lines; with `"expand": false` the block is only highlighted. A figure can start with all details closed (the timelines do), so each question opens only the periods it names.

Every line of text in a figure comes from the answers in the livret; the figures add no fact. A test checks that each id in `visuals.json` exists in the database and that each highlighted part exists in its figure. To add a figure, write one component in `src/visuals`, list its parts in `figureData.ts`, register it in `registry.tsx`, and map the questions in `visuals.json`.

#### Maps

A map is a figure that draws SVG with `react-native-svg` above the list or timeline of the same topic, which takes the same highlight. `FranceMap` shows borders, seas, mountains, rivers, big cities and prefectures. `EuropeMap` shows the six founders, the 27 members, the countries that joined in 1973 and the 2020 exit of the United Kingdom. `OverseasMap` shows the 12 territories on a world map, plus a Caribbean inset when the question is about the Antilles. The parts a question can highlight are listed in `figureData.ts`.

Hand-kept lists that must match the livret:

- `FOUNDERS`, `JOINED_1973`, `EU_MEMBERS` and `TERRITORIES` (with the status of each territory) in `scripts/buildMapData.py`: they follow the European table and the overseas answers of the livret. `EU_MEMBERS` also holds the code of northern Cyprus, so that Cyprus is drawn whole.
- `BIG_CITIES`, `PREFECTURES` and `RIVER_CITIES` in `FranceMap.tsx`: the cities drawn for each question.

Label and marker positions in the script are drawing data.

The shapes are in `src/visuals/geo` and are committed. They are generated because hand-written coordinates would be hard to check and to redo. Run the script only to change the maps, with a folder holding the [Natural Earth](https://github.com/nvkelso/natural-earth-vector) (public domain) files `ne_10m_admin_0_countries.geojson`, `ne_10m_admin_1_states_provinces.geojson` and `ne_10m_rivers_lake_centerlines.geojson`:

```bash
python3 -I scripts/buildMapData.py <folder with the three geojson files>
```

The script projects the coordinates (Lambert conformal conic for France and Europe, equirectangular for the world and the Antilles inset), joins the borders of the metropolitan departments into region borders, and simplifies the lines to keep the files near 200 KB in total. Do not edit the generated files by hand. `react-native-svg` is a native module, so rebuild the app once with `npx expo run:android` after adding it. An older build without the module shows the lists and leaves the maps out (`MapCanvas` checks for the module); it does not crash.

---

## 🛠️ Development Principles

- **Type Safety**: 100% TypeScript coverage with strict checking.
- **Offline Reliability**: Question data is bundled with the app and read from the local database.
- **Performance**: Heavy use of `useMemo` and `useCallback` to prevent unnecessary re-renders in large question lists.
- **Consistency**: Colors come from `src/theme/palette.ts`; buttons, cards, headers and segmented controls come from `src/shared/components/ui`.
- **Chapter colors**: `src/theme/chapterAccents.ts` gives each chapter, and the personal questions, an icon, a fill color (the background behind white text) and a tint (the text or icon color on a card). A test checks that every chapter in the database has an entry, and that white text on the fill and the tint on the card each keep a contrast of at least 4.5 to 1 in light and dark mode.
