import { StyleSheet } from "react-native";

export const sharedStyles = StyleSheet.create({
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 15,
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },

    container: {
        flex: 1,
    },

    centeredContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 16,
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
    },

    spaceBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    mediumShadow: {
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },

    premiumCard: {
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1,
        elevation: 4,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
});

export const getCardContainerStyle = (theme: {
    colors: { card: string; divider: string };
}) => ({
    backgroundColor: theme.colors.card,
    borderBottomColor: theme.colors.divider,
});
