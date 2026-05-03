import React from "react";
import {
    View, Text, StyleSheet, TouchableOpacity,
    ScrollView, SafeAreaView
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function HomeScreen({ navigation }) {
    const { user, logout } = useAuth();

    const menuItems = [
    { icon: "📚", label: "Modules", screen: "Modules", color: "#e8f5e9" },
    { icon: "🏅", label: "Badges", screen: "Badges", color: "#fff8e1" },
    { icon: "🏆", label: "Leaderboard", screen: "Leaderboard", color: "#e3f2fd" },
    { icon: "👤", label: "Profile", screen: "Profile", color: "#fce4ec" },
];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Top Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.name?.split(" ")[0]} 👋</Text>
                        <Text style={styles.school}>{user?.school}</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                {/* Points Card */}
                <View style={styles.pointsCard}>
                    <Text style={styles.pointsLabel}>🌍 Your Eco Points</Text>
                    <Text style={styles.pointsValue}>{user?.points || 0}</Text>
                    <Text style={styles.pointsSubtext}>Keep completing activities to earn more!</Text>
                </View>

                {/* Role Badge */}
                <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>
                        {user?.role === "teacher" ? "👨‍🏫 Teacher" : "🎒 Student"}
                    </Text>
                </View>

                {/* Menu Grid */}
                <Text style={styles.sectionTitle}>What would you like to do?</Text>
                <View style={styles.grid}>
                    {menuItems.map((item) => (
                        <TouchableOpacity
                            key={item.screen}
                            style={[styles.card, { backgroundColor: item.color }]}
                            onPress={() => navigation.navigate(item.screen)}
                        >
                            <Text style={styles.cardIcon}>{item.icon}</Text>
                            <Text style={styles.cardLabel}>{item.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 30,
        paddingBottom: 10
    },
    greeting: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    school: {
        fontSize: 13,
        color: "#777",
        marginTop: 2
    },
    logoutBtn: {
        backgroundColor: "#ffebee",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20
    },
    logoutText: {
        color: "#c62828",
        fontWeight: "600",
        fontSize: 13
    },
    pointsCard: {
        backgroundColor: "#2e7d32",
        margin: 20,
        borderRadius: 20,
        padding: 30,
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5
    },
    pointsLabel: {
        color: "#c8e6c9",
        fontSize: 15,
        marginBottom: 8
    },
    pointsValue: {
        color: "#fff",
        fontSize: 56,
        fontWeight: "bold"
    },
    pointsSubtext: {
        color: "#a5d6a7",
        fontSize: 13,
        marginTop: 8,
        textAlign: "center"
    },
    roleBadge: {
        alignSelf: "center",
        backgroundColor: "#fff",
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 24,
        elevation: 2
    },
    roleText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333"
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        paddingHorizontal: 20,
        marginBottom: 12
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 12,
        justifyContent: "space-between"
    },
    card: {
        width: "47%",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6
    },
    cardIcon: {
        fontSize: 36,
        marginBottom: 10
    },
    cardLabel: {
        fontSize: 15,
        fontWeight: "600",
        color: "#333"
    }
});