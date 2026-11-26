const sharedModuleNameMapper = {
    "^@/(.*)$": "<rootDir>/src/$1",
};

const expoTransformIgnorePatterns = [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|@sentry|native-base|react-native-svg)",
];

const projects = [
    {
        displayName: "unit",
        preset: "ts-jest",
        testEnvironment: "node",
        testMatch: ["**/__tests__/**/*.test.ts", "**/*.test.ts"],
        testPathIgnorePatterns: [
            "/node_modules/",
            "/test-utils",
            "<rootDir>/functions/",
        ],
        setupFilesAfterEnv: ["<rootDir>/jest.setup.unit.js"],
        moduleNameMapper: sharedModuleNameMapper,
        transform: {
            "^.+\\.ts$": [
                "ts-jest",
                {
                    tsconfig: {
                        esModuleInterop: true,
                    },
                },
            ],
        },
    },
    {
        displayName: "integration",
        preset: "jest-expo",
        transformIgnorePatterns: expoTransformIgnorePatterns,
        setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
        testMatch: ["**/__tests__/**/*.test.tsx", "**/*.test.tsx"],
        testPathIgnorePatterns: [
            "/node_modules/",
            "/test-utils",
            "<rootDir>/functions/",
        ],
        moduleNameMapper: sharedModuleNameMapper,
    },
];

module.exports = {
    projects,
    collectCoverageFrom: [
        "src/**/*.{ts,tsx}",
        "!src/**/*.d.ts",
        "!src/**/__tests__/**",
        "!src/**/*.test.{ts,tsx}",
        "!src/**/*.spec.{ts,tsx}",
    ],
};
