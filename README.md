# 🇫🇷 Naturalisation Test Civique

A modern React Native / Expo mobile application designed to help you prepare for the French citizenship test (_test civique de naturalisation_). Study smarter, practice harder, and track your progress toward becoming a French citizen.

---

## ✨ Features

### 📖 Learning & Discovery

- **Browsing by Chapter**: Read the questions in the order of the 2026 livret du citoyen, chapter by chapter and section by section, plus the personal interview questions.
- **Detailed Explanations**: Understand the "why" behind every answer with context-rich explanations.

### 🛠️ Advanced Tools

- **Search**: One search field that looks in questions and answers, an optional chapter filter, a filter for the questions that public sources name as asked at the interview (they also carry a label on the question card), and recent searches (up to 50 results are shown). A full question id such as `l26_p5_63` finds that question; with a chapter selected, only that chapter is searched.
- **Answers**: Shown as paragraphs and bullet lists; answers that list dates are bullet lists that start with the date.
- **Figures**: About 170 questions show a diagram under the answer: the institutions, the levels of local government, a timeline of French history, the ages that matter, the symbols of the Republic, the overseas territories, the steps of the European construction and France in lists. The part a question asks about is highlighted, and a tap opens the figure full screen.
- **Maps**: some questions show a map above the list: France (borders, seas, mountains, rivers, big cities, prefectures), Europe (the six founders, the 27 members, the countries that joined in 1973 and the 2020 exit of the United Kingdom) and the overseas territories (with a Caribbean inset for questions about the Antilles).
- **Chapter colors**: Each chapter, and the personal questions, has its own color and icon. The icon shows on the Home cards and the search results; the color also shows on the chapter header, the question screen and the search chips.
- **Customization**: Light, dark or the device appearance, text size, line spacing, and a switch for the Google voice when cloud speech is configured.

### 🌐 Technical Excellence

- **Offline First**: Questions are bundled with the app and read from a local SQLite database; Firebase is used only for cloud speech.
- **Platforms**: Built for Android and iOS (the project is used and tested on Android).
- **Modern Stack**: Built with React Native 0.81, Expo 54, and TypeScript.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v20 or higher
- **npm**: v10 or higher
- **Expo CLI**: Installed via `npm install -g expo-cli`

### Installation

1. **Clone and Setup**:

    ```bash
    make setup
    ```

    _This will install dependencies and create your `.env` file from the template._

2. **Configure Firebase**:
   Open `.env` and fill in your Firebase credentials.

3. **Run the App**:
    ```bash
    make run
    ```
    _Alternatively, use `make android` or `make ios` for platform-specific targets._

---

## 📂 Project Structure

```text
.
├── assets              # Static assets (images, icons, splash screen)
├── docs                # Technical documentation and architecture
├── src                 # Application source code
│   ├── config          # Global configurations (Firebase, App Check, Sentry)
│   ├── data            # Question JSON files the database seed reads
│   ├── database        # SQLite schema, seed and queries
│   ├── navigation      # Tab and Stack navigation definitions
│   ├── search          # Search screen
│   ├── settings        # User preferences and app info
│   ├── shared          # Reusable components, hooks, contexts, and utils
│   ├── theme           # Light and dark palettes, chapter colors and icons
│   └── welcome         # Landing and chapter browsing screens
├── Makefile            # Project automation commands
├── App.tsx             # Application entry point
└── package.json        # Dependencies and scripts
```

For a deeper dive into the system design, check out [Project Architecture](docs/project-architecture.md).

---

## 🧪 Development

| Command       | Description                         |
| :------------ | :---------------------------------- |
| `make test`   | Run all unit and integration tests  |
| `make lint`   | Run TypeScript type checking        |
| `make format` | Format source code with Prettier    |
| `make clean`  | Wipe `node_modules` and start fresh |

---

## ⚖️ License

Private — All Rights Reserved.
