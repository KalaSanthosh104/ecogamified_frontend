import React from "react";
import {
    View, Text, StyleSheet, SafeAreaView,
    ScrollView, TouchableOpacity, Alert
} from "react-native";
import { useAuth } from "../context/AuthContext";

export default function ProfileScreen() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Logout", style: "destructive", onPress: logout }
            ]
        );
    };

    const infoItems = [
        { label: "Full Name", value: user?.name, icon: "👤" },
        { label: "Email", value: user?.email, icon: "📧" },
        { label: "School", value: user?.school, icon: "🏫" },
        { label: "Role", value: user?.role === "teacher" ? "Teacher 👨‍🏫" : "Student 🎒", icon: "🪪" },
        { label: "Eco Points", value: `${user?.points || 0} pts`, icon: "🌍" },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user?.name?.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.name}>{user?.name}</Text>
                    <Text style={styles.school}>{user?.school}</Text>

                    {/* Points pill */}
                    <View style={styles.pointsPill}>
                        <Text style={styles.pointsPillText}>🌱 {user?.points || 0} Eco Points</Text>
                    </View>
                </View>

                {/* Info Cards */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account Info</Text>
                    {infoItems.map((item, index) => (
                        <View key={index} style={styles.infoCard}>
                            <Text style={styles.infoIcon}>{item.icon}</Text>
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>{item.label}</Text>
                                <Text style={styles.infoValue}>{item.value || "—"}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>🚪 Logout</Text>
                </TouchableOpacity>

                <Text style={styles.version}>EcoGamified v1.0.0</Text>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9"
    },
    avatarSection: {
        alignItems: "center",
        paddingVertical: 32,
        backgroundColor: "#2e7d32",
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 24
    },
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
        elevation: 4
    },
    avatarText: {
        fontSize: 40,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    name: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#fff"
    },
    school: {
        fontSize: 14,
        color: "#a5d6a7",
        marginTop: 4
    },
    pointsPill: {
        marginTop: 12,
        backgroundColor: "#1b5e20",
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20
    },
    pointsPillText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 14
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 12
    },
    infoCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        elevation: 1,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 4
    },
    infoIcon: {
        fontSize: 24,
        marginRight: 14
    },
    infoContent: {
        flex: 1
    },
    infoLabel: {
        fontSize: 12,
        color: "#aaa",
        marginBottom: 2
    },
    infoValue: {
        fontSize: 15,
        fontWeight: "600",
        color: "#333",
        textTransform: "capitalize"
    },
    logoutBtn: {
        marginHorizontal: 20,
        backgroundColor: "#ffebee",
        borderRadius: 14,
        padding: 16,
        alignItems: "center",
        marginBottom: 16,
        elevation: 1
    },
    logoutText: {
        color: "#c62828",
        fontWeight: "bold",
        fontSize: 16
    },
    version: {
        textAlign: "center",
        color: "#bbb",
        fontSize: 12,
        marginBottom: 32
    }
});