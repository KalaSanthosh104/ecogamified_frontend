import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, SafeAreaView, ActivityIndicator, RefreshControl
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { getPendingSubmissions, getAllStudents } from "../api/api";

export default function TeacherHomeScreen({ navigation }) {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({
        totalStudents: 0,
        pendingSubmissions: 0,
        approvedSubmissions: 0
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = async () => {
        try {
            const [submissionsRes, studentsRes] = await Promise.all([
                getPendingSubmissions(),
                getAllStudents()
            ]);

            const pending = submissionsRes?.submissions?.length || 0;
            const students = studentsRes?.leaderboard?.filter(
                u => u.role !== "teacher"
            ).length || 0;

            setStats({
                totalStudents: students,
                pendingSubmissions: pending,
            });
        } catch (err) {
            console.log("Error fetching stats:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchStats();
    };

    const menuItems = [
        {
            icon: "📋",
            label: "Submissions",
            sublabel: `${stats.pendingSubmissions} pending`,
            screen: "Submissions",
            color: "#fff8e1",
            urgent: stats.pendingSubmissions > 0
        },
        {
            icon: "👥",
            label: "Students",
            sublabel: `${stats.totalStudents} enrolled`,
            screen: "Students",
            color: "#e3f2fd",
            urgent: false
        },
        {
            icon: "🏅",
            label: "Badges",
            sublabel: "Manage badges",
            screen: "Badges",
            color: "#f3e5f5",
            urgent: false
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={["#2e7d32"]}
                    />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>
                            Hello, {user?.name?.split(" ")[0]} 👋
                        </Text>
                        <Text style={styles.role}>👨‍🏫 Teacher · {user?.school}</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                {/* Stats Row */}
                {loading ? (
                    <ActivityIndicator
                        color="#2e7d32"
                        style={{ marginVertical: 24 }}
                    />
                ) : (
                    <View style={styles.statsRow}>
                        <View style={styles.statCard}>
                            <Text style={styles.statValue}>{stats.totalStudents}</Text>
                            <Text style={styles.statLabel}>Students</Text>
                        </View>
                        <View style={[styles.statCard, stats.pendingSubmissions > 0 && styles.urgentCard]}>
                            <Text style={styles.statValue}>{stats.pendingSubmissions}</Text>
                            <Text style={styles.statLabel}>Pending</Text>
                        </View>
                    </View>
                )}

                {/* Pending Alert */}
                {stats.pendingSubmissions > 0 && (
                    <TouchableOpacity
                        style={styles.alertBanner}
                        onPress={() => navigation.navigate("Submissions")}
                    >
                        <Text style={styles.alertText}>
                            ⚠️ {stats.pendingSubmissions} submission{stats.pendingSubmissions > 1 ? "s" : ""} waiting for your review
                        </Text>
                        <Text style={styles.alertAction}>Review →</Text>
                    </TouchableOpacity>
                )}

                {/* Menu */}
                <Text style={styles.sectionTitle}>Teacher Dashboard</Text>
                {menuItems.map((item) => (
                    <TouchableOpacity
                        key={item.screen}
                        style={[styles.menuCard, { backgroundColor: item.color }]}
                        onPress={() => navigation.navigate(item.screen)}
                    >
                        <Text style={styles.menuIcon}>{item.icon}</Text>
                        <View style={styles.menuInfo}>
                            <Text style={styles.menuLabel}>{item.label}</Text>
                            <Text style={styles.menuSublabel}>{item.sublabel}</Text>
                        </View>
                        {item.urgent && (
                            <View style={styles.urgentBadge}>
                                <Text style={styles.urgentBadgeText}>!</Text>
                            </View>
                        )}
                        <Text style={styles.menuArrow}>›</Text>
                    </TouchableOpacity>
                ))}

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9"
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 16
    },
    greeting: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    role: {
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
    statsRow: {
        flexDirection: "row",
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 16
    },
    statCard: {
        flex: 1,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        alignItems: "center",
        elevation: 2
    },
    urgentCard: {
        backgroundColor: "#fff3e0",
        borderWidth: 1.5,
        borderColor: "#ef6c00"
    },
    statValue: {
        fontSize: 36,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    statLabel: {
        fontSize: 13,
        color: "#777",
        marginTop: 4
    },
    alertBanner: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#fff3e0",
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: "#ef6c00"
    },
    alertText: {
        fontSize: 13,
        color: "#e65100",
        flex: 1
    },
    alertAction: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#ef6c00",
        marginLeft: 8
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        paddingHorizontal: 20,
        marginBottom: 12
    },
    menuCard: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 20,
        marginBottom: 12,
        borderRadius: 16,
        padding: 18,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6
    },
    menuIcon: {
        fontSize: 32,
        marginRight: 16
    },
    menuInfo: {
        flex: 1
    },
    menuLabel: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333"
    },
    menuSublabel: {
        fontSize: 13,
        color: "#777",
        marginTop: 2
    },
    urgentBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#ef6c00",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 8
    },
    urgentBadgeText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 13
    },
    menuArrow: {
        fontSize: 24,
        color: "#bbb"
    }
});