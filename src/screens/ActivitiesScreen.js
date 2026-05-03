import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, FlatList,
    ActivityIndicator, RefreshControl, SafeAreaView, TouchableOpacity
} from "react-native";
import { getActivities } from "../api/api";

export default function ActivitiesScreen() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const fetchActivities = async () => {
        try {
            setError(null);
            const res = await getActivities();
            if (Array.isArray(res)) {
                setActivities(res);
            } else {
                setError("Could not load activities.");
            }
        } catch (err) {
            setError("Could not connect to server.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchActivities();
    };

    const getCategoryColor = (category) => {
        const colors = {
            recycling: "#e8f5e9",
            energy: "#fff8e1",
            water: "#e3f2fd",
            transport: "#f3e5f5",
            food: "#fce4ec",
        };
        return colors[category?.toLowerCase()] || "#f5f5f5";
    };

    const getCategoryIcon = (category) => {
        const icons = {
            recycling: "♻️",
            energy: "⚡",
            water: "💧",
            transport: "🚲",
            food: "🥗",
        };
        return icons[category?.toLowerCase()] || "🌱";
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2e7d32" />
                <Text style={styles.loadingText}>Loading activities...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>😕</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchActivities}>
                    <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (activities.length === 0) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>🌱</Text>
                <Text style={styles.errorText}>No activities yet.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={activities}
                keyExtractor={(item) => item._id}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2e7d32"]} />
                }
                contentContainerStyle={styles.list}
                ListHeaderComponent={
                    <Text style={styles.headerText}>🌿 Eco Activities</Text>
                }
                renderItem={({ item }) => (
                    <View style={[styles.card, { backgroundColor: getCategoryColor(item.category) }]}>
                        <View style={styles.cardTop}>
                            <Text style={styles.cardIcon}>{getCategoryIcon(item.category)}</Text>
                            <View style={styles.cardInfo}>
                                <Text style={styles.cardTitle}>{item.title}</Text>
                                <Text style={styles.cardCategory}>{item.category}</Text>
                            </View>
                            <View style={styles.pointsBadge}>
                                <Text style={styles.pointsText}>+{item.points || 0}</Text>
                                <Text style={styles.pointsLabel}>pts</Text>
                            </View>
                        </View>
                        {item.description ? (
                            <Text style={styles.cardDesc}>{item.description}</Text>
                        ) : null}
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
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6
    },
    cardTop: {
        flexDirection: "row",
        alignItems: "center"
    },
    cardIcon: {
        fontSize: 32,
        marginRight: 12
    },
    cardInfo: {
        flex: 1
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333"
    },
    cardCategory: {
        fontSize: 13,
        color: "#777",
        marginTop: 2,
        textTransform: "capitalize"
    },
    pointsBadge: {
        backgroundColor: "#2e7d32",
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
        alignItems: "center"
    },
    pointsText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 15
    },
    pointsLabel: {
        color: "#a5d6a7",
        fontSize: 10
    },
    cardDesc: {
        marginTop: 10,
        fontSize: 13,
        color: "#555",
        lineHeight: 18
    }
});