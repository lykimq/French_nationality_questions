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

| Directory      | Purpose                                                              |
| :------------- | :------------------------------------------------------------------- |
| `src/config`   | Global settings for Firebase, Sentry, and the Icon system.           |
| `src/shared`   | The foundation: reusable UI, global contexts, hooks, and services.   |
| `src/database` | SQLite schema, the seed that fills it, and the read queries.         |
| `src/theme`    | Our design system, containing color palettes and typography rules.   |
| `src/data`     | JSON question files the seed reads: livret 2026 and vie personnelle. |

---

## 💾 Data Architecture & State Management

Our state management is handled through a hierarchy of **React Context Providers**, ensuring data is available where needed without "prop drilling."

### Provider Hierarchy

1.  **DataProvider**: Reads questions from SQLite and exposes them to the app.
2.  **IconProvider**: Manages 3D icon variants and theme-specific iconography.
3.  **ThemeProvider**: Handles color schemes (Light, Dark, and Custom themes).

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

Built for speed. It normalizes French accents and special characters to provide a "fuzzy" search experience across the entire question database.

---

## 🛠️ Development Principles

- **Type Safety**: 100% TypeScript coverage with strict checking.
- **Offline Reliability**: Question data is bundled with the app and read from the local database.
- **Performance**: Heavy use of `useMemo` and `useCallback` to prevent unnecessary re-renders in large question lists.
- **Consistency**: All UI elements derive their style from the centralized `src/theme` system.
