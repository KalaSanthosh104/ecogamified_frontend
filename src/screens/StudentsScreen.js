import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, FlatList,
    ActivityIndicator, SafeAreaView, RefreshControl,
    TouchableOpacity, TextInput
} from "react-native";
import { getAllStudents } from "../api/api";

export default function StudentsScreen() {
    const [students, setStudents] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");

    const fetchStudents = async () => {
        try {
            setError(null);
            const res = await getAllStudents();
            if (res?.leaderboard) {
                const onlyStudents = res.leaderboard.filter(
                    u => u.role !== "teacher"
                );
                setStudents(onlyStudents);
                setFiltered(onlyStudents);
            } else {
                setError("Could not load students.");
            }
        } catch (err) {
            setError("Could not connect to server.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchStudents();
    };

    const handleSearch = (text) => {
        setSearch(text);
        if (text.trim() === "") {
            setFiltered(students);
        } else {
            const lower = text.toLowerCase();
            setFiltered(
                students.filter(s =>
                    s.name?.toLowerCase().includes(lower) ||
                    s.school?.toLowerCase().includes(lower)
                )
            );
        }
    };

    const getRankIcon = (index) => {
        if (index === 0) return "🥇";
        if (index === 1) return "🥈";
        if (index === 2) return "🥉";
        return `#${index + 1}`;
    };

    const getLevelLabel = (points) => {
        if (points >= 500) return { label: "Expert 🌟", color: "#f9a825" };
        if (points >= 300) return { label: "Advanced 🔥", color: "#ef6c00" };
        if (points >= 150) return { label: "Intermediate 🌿", color: "#2e7d32" };
        return { label: "Beginner 🌱", color: "#78909c" };
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2e7d32" />
                <Text style={styles.loadingText}>Loading students...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>😕</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchStudents}>
                    <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={filtered}
                keyExtractor={(item) => item._id}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={["#2e7d32"]}
                    />
                }
                contentContainerStyle={styles.list}
                ListHeaderComponent={
                    <>
                        <Text style={styles.headerText}>
                            👥 All Students ({students.length})
                        </Text>

                        {/* Search Bar */}
                        <View style={styles.searchBar}>
                            <Text style={styles.searchIcon}>🔍</Text>
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by name or school..."
                                placeholderTextColor="#aaa"
                                value={search}
                                onChangeText={handleSearch}
                            />
                        </View>

                        {/* Summary Cards */}
                        <View style={styles.summaryRow}>
                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryValue}>{students.length}</Text>
                                <Text style={styles.summaryLabel}>Total</Text>
                            </View>
                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryValue}>
                                    {students.filter(s => (s.ecoPoints || 0) > 0).length}
                                </Text>
                                <Text style={styles.summaryLabel}>Active</Text>
                            </View>
                            <View style={styles.summaryCard}>
                                <Text style={styles.summaryValue}>
                                    {students.length > 0
                                        ? Math.round(
                                            students.reduce((a, s) => a + (s.ecoPoints || 0), 0)
                                            / students.length
                                        )
                                        : 0}
                                </Text>
                                <Text style={styles.summaryLabel}>Avg Pts</Text>
                            </View>
                        </View>
                    </>
                }
                ListEmptyComponent={
                    <View style={styles.centered}>
                        <Text style={styles.errorEmoji}>🔍</Text>
                        <Text style={styles.errorText}>No students found</Text>
                    </View>
                }
                renderItem={({ item, index }) => {
                    const level = getLevelLabel(item.ecoPoints || 0);
                    return (
                        <View style={styles.card}>
                            {/* Rank */}
                            <View style={styles.rankBox}>
                                <Text style={styles.rankText}>{getRankIcon(index)}</Text>
                            </View>

                            {/* Avatar */}
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {item.name?.charAt(0).toUpperCase()}
                                </Text>
                            </View>

                            {/* Info */}
                            <View style={styles.info}>
                                <Text style={styles.name}>{item.name}</Text>
                                <Text style={styles.school}>{item.school}</Text>
                                <View style={[styles.levelPill, { backgroundColor: level.color + "22" }]}>
                                    <Text style={[styles.levelText, { color: level.color }]}>
                                        {level.label}
                                    </Text>
                                </View>
                            </View>

                            {/* Points */}
                            <View style={styles.pointsBox}>
                                <Text style={styles.pointsValue}>{item.ecoPoints || 0}</Text>
                                <Text style={styles.pointsLabel}>pts</Text>
                            </View>
                        </View>
                    );
                }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9"
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20
    },
    loadingText: {
        marginTop: 12,
        color: "#777",
        fontSize: 15
    },
    errorEmoji: {
        fontSize: 48,
        marginBottom: 12
    },
    errorText: {
        fontSize: 16,
        color: "#777",
        textAlign: "center"
    },
    retryBtn: {
        marginTop: 16,
        backgroundColor: "#2e7d32",
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 20
    },
    retryText: {
        color: "#fff",
        fontWeight: "600"
    },
    list: {
        padding: 16
    },
    headerText: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#2e7d32",
        marginBottom: 16
    },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 16,
        elevation: 2
    },
    searchIcon: {
        fontSize: 16,
        marginRight: 8
    },
    searchInput: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 14,
        color: "#333"
    },
    summaryRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 16
    },
    summaryCard: {
        flex: 1,
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 14,
        alignItems: "center",
        elevation: 1
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    summaryLabel: {
        fontSize: 12,
        color: "#aaa",
        marginTop: 2
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 4
    },
    rankBox: {
        width: 32,
        alignItems: "center"
    },
    rankText: {
        fontSize: 16
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#2e7d32",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12
    },
    avatarText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold"
    },
    info: {
        flex: 1
    },
    name: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#333"
    },
    school: {
        fontSize: 12,
        color: "#777",
        marginTop: 1
    },
    levelPill: {
        alignSelf: "flex-start",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginTop: 4
    },
    levelText: {
        fontSize: 11,
        fontWeight: "600"
    },
    pointsBox: {
        alignItems: "center",
        backgroundColor: "#e8f5e9",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6
    },
    pointsValue: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    pointsLabel: {
        fontSize: 10,
        color: "#81c784"
    }
});