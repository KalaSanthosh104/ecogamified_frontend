import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, FlatList,
    ActivityIndicator, RefreshControl, SafeAreaView, TouchableOpacity
} from "react-native";
import { getBadges } from "../api/api";

export default function BadgesScreen() {
    const [badges, setBadges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchBadges = async () => {
        try {
            setError(null);
            const res = await getBadges();
            if (Array.isArray(res)) {
                setBadges(res);
            } else {
                setError("Could not load badges.");
            }
        } catch (err) {
            setError("Could not connect to server.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchBadges();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchBadges();
    };

    const getBadgeColor = (level) => {
        const colors = {
            bronze: "#fff3e0",
            silver: "#f5f5f5",
            gold: "#fffde7",
            platinum: "#e3f2fd",
        };
        return colors[level?.toLowerCase()] || "#f1f8e9";
    };

    const getBadgeIcon = (level) => {
        const icons = {
            bronze: "🥉",
            silver: "🥈",
            gold: "🥇",
            platinum: "💎",
        };
        return icons[level?.toLowerCase()] || "🏅";
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2e7d32" />
                <Text style={styles.loadingText}>Loading badges...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>😕</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchBadges}>
                    <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (badges.length === 0) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>🏅</Text>
                <Text style={styles.errorText}>No badges available yet.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={badges}
                keyExtractor={(item) => item._id}
                numColumns={2}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={["#2e7d32"]}
                    />
                }
                contentContainerStyle={styles.list}
                ListHeaderComponent={
                    <Text style={styles.headerText}>🏅 Eco Badges</Text>
                }
                renderItem={({ item }) => (
                    <View style={[styles.card, { backgroundColor: getBadgeColor(item.level) }]}>
                        <Text style={styles.badgeIcon}>{getBadgeIcon(item.level)}</Text>
                        <Text style={styles.badgeName}>{item.name}</Text>
                        {item.level ? (
                            <View style={styles.levelPill}>
                                <Text style={styles.levelText}>{item.level}</Text>
                            </View>
                        ) : null}
                        {item.description ? (
                            <Text style={styles.badgeDesc}>{item.description}</Text>
                        ) : null}
                        <Text style={styles.pointsRequired}>
                            {item.pointsRequired ? `${item.pointsRequired} pts required` : ""}
                        </Text>
                    </View>
                )}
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
    card: {
        flex: 1,
        borderRadius: 16,
        padding: 16,
        margin: 6,
        alignItems: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6
    },
    badgeIcon: {
        fontSize: 42,
        marginBottom: 8
    },
    badgeName: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#333",
        textAlign: "center"
    },
    levelPill: {
        marginTop: 6,
        backgroundColor: "#2e7d32",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10
    },
    levelText: {
        color: "#fff",
        fontSize: 11,
        fontWeight: "600",
        textTransform: "capitalize"
    },
    badgeDesc: {
        fontSize: 12,
        color: "#777",
        textAlign: "center",
        marginTop: 6,
        lineHeight: 16
    },
    pointsRequired: {
        fontSize: 11,
        color: "#aaa",
        marginTop: 4
    }
});