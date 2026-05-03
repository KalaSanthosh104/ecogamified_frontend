import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, FlatList,
    ActivityIndicator, RefreshControl, SafeAreaView, TouchableOpacity
} from "react-native";
import { getLeaderboard } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function LeaderboardScreen() {
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchUsers = async () => {
       try {
           setError(null);
           const res = await getLeaderboard();

        // handle both array and object response
           const data = Array.isArray(res)
               ? res
               : res?.leaderboard || res?.users || [];

           if (data.length >= 0) {
               const sorted = data.sort((a, b) => (b.ecoPoints || 0) - (a.ecoPoints || 0));
               setUsers(sorted);
            } else {
               setError("Could not load leaderboard.");
           }
        } catch (err) {
            setError("Could not connect to server.");
       } finally {
           setLoading(false);
           setRefreshing(false);
       }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchUsers();
    };

    const getRankStyle = (index) => {
        if (index === 0) return { bg: "#fffde7", border: "#f9a825" };
        if (index === 1) return { bg: "#f5f5f5", border: "#9e9e9e" };
        if (index === 2) return { bg: "#fff3e0", border: "#ef6c00" };
        return { bg: "#fff", border: "#e0e0e0" };
    };

    const getRankIcon = (index) => {
        if (index === 0) return "🥇";
        if (index === 1) return "🥈";
        if (index === 2) return "🥉";
        return `#${index + 1}`;
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2e7d32" />
                <Text style={styles.loadingText}>Loading leaderboard...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>😕</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchUsers}>
                    <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (users.length === 0) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>🏆</Text>
                <Text style={styles.errorText}>No users on leaderboard yet.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={users}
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
                        <Text style={styles.headerText}>🏆 Leaderboard</Text>

                        {/* Top 3 Podium */}
                        {users.length >= 3 && (
                            <View style={styles.podium}>
                                {/* 2nd place */}
                                <View style={styles.podiumItem}>
                                    <Text style={styles.podiumEmoji}>🥈</Text>
                                    <Text style={styles.podiumName} numberOfLines={1}>
                                        {users[1]?.name?.split(" ")[0]}
                                    </Text>
                                    <View style={[styles.podiumBar, { height: 60, backgroundColor: "#9e9e9e" }]}>
                                        <Text style={styles.podiumPoints}>{users[1]?.ecopoints || 0}</Text>
                                    </View>
                                </View>
                                {/* 1st place */}
                                <View style={styles.podiumItem}>
                                    <Text style={styles.podiumEmoji}>🥇</Text>
                                    <Text style={styles.podiumName} numberOfLines={1}>
                                        {users[0]?.name?.split(" ")[0]}
                                    </Text>
                                    <View style={[styles.podiumBar, { height: 90, backgroundColor: "#f9a825" }]}>
                                        <Text style={styles.podiumPoints}>{users[0]?.ecopoints || 0}</Text>
                                    </View>
                                </View>
                                {/* 3rd place */}
                                <View style={styles.podiumItem}>
                                    <Text style={styles.podiumEmoji}>🥉</Text>
                                    <Text style={styles.podiumName} numberOfLines={1}>
                                        {users[2]?.name?.split(" ")[0]}
                                    </Text>
                                    <View style={[styles.podiumBar, { height: 45, backgroundColor: "#ef6c00" }]}>
                                        <Text style={styles.podiumPoints}>{users[2]?.ecopoints || 0}</Text>
                                    </View>
                                </View>
                            </View>
                        )}

                        <Text style={styles.allRankings}>All Rankings</Text>
                    </>
                }
                renderItem={({ item, index }) => {
                    const rankStyle = getRankStyle(index);
                    const isMe = item._id === user?._id;

                    return (
                        <View style={[
                            styles.card,
                            { backgroundColor: rankStyle.bg, borderColor: rankStyle.border },
                            isMe && styles.myCard
                        ]}>
                            {/* Rank */}
                            <View style={styles.rankContainer}>
                                <Text style={styles.rankIcon}>{getRankIcon(index)}</Text>
                            </View>

                            {/* Avatar */}
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {item.name?.charAt(0).toUpperCase()}
                                </Text>
                            </View>

                            {/* Info */}
                            <View style={styles.info}>
                                <Text style={styles.name}>
                                    {item.name} {isMe ? "(You)" : ""}
                                </Text>
                                <Text style={styles.school}>{item.school}</Text>
                            </View>

                            {/* Points */}
                            <View style={styles.pointsBadge}>
                                <Text style={styles.pointsValue}>{item.points || 0}</Text>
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
        backgroundColor: "#f1f8e9",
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
    podium: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "flex-end",
        marginBottom: 24,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        elevation: 2
    },
    podiumItem: {
        alignItems: "center",
        marginHorizontal: 12
    },
    podiumEmoji: {
        fontSize: 28,
        marginBottom: 4
    },
    podiumName: {
        fontSize: 13,
        fontWeight: "600",
        color: "#333",
        marginBottom: 4,
        maxWidth: 70,
        textAlign: "center"
    },
    podiumBar: {
        width: 60,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center"
    },
    podiumPoints: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 13
    },
    allRankings: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 12
    },
    card: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1.5,
        elevation: 1
    },
    myCard: {
        borderColor: "#2e7d32",
        borderWidth: 2
    },
    rankContainer: {
        width: 36,
        alignItems: "center"
    },
    rankIcon: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#555"
    },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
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
        fontWeight: "600",
        color: "#333"
    },
    school: {
        fontSize: 12,
        color: "#777",
        marginTop: 2
    },
    pointsBadge: {
        alignItems: "center",
        backgroundColor: "#2e7d32",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6
    },
    pointsValue: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 15
    },
    pointsLabel: {
        color: "#a5d6a7",
        fontSize: 10
    }
});