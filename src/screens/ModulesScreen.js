import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, FlatList,
    TouchableOpacity, SafeAreaView, ScrollView
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { getMySubmissions } from "../api/api";

const MODULES = [
    {
        id: 1,
        title: "Environmental Basics & Ecosystems",
        topic: "What is Environment",
        task: "Go outside and identify 5 natural elements and 5 man-made elements around you. Take a photo showing both.",
        icon: "🌍",
        color: "#e8f5e9",
        borderColor: "#66bb6a",
        points: 10
    },
    {
        id: 2,
        title: "Climate Change & Global Warming",
        topic: "Greenhouse Effect",
        task: "Take a photo of any activity in your daily life that contributes to or reduces greenhouse gas emissions. Explain in the caption.",
        icon: "🌡️",
        color: "#fff8e1",
        borderColor: "#ffca28",
        points: 10
    },
    {
        id: 3,
        title: "Waste Management & Recycling",
        topic: "Types of Waste",
        task: "Sort waste at home into wet, dry, and e-waste. Take a photo of the sorted waste bins.",
        icon: "♻️",
        color: "#e3f2fd",
        borderColor: "#42a5f5",
        points: 10
    },
    {
        id: 4,
        title: "Water Conservation",
        topic: "Water Cycle",
        task: "Find one example of water wastage at home or school and fix it. Take a before and after photo.",
        icon: "💧",
        color: "#e0f7fa",
        borderColor: "#26c6da",
        points: 10
    },
    {
        id: 5,
        title: "Energy & Sustainable Resources",
        topic: "Renewable Energy",
        task: "Find 3 renewable energy sources in your area (solar panels, windmills etc.) or at home. Take a photo.",
        icon: "⚡",
        color: "#fff3e0",
        borderColor: "#ffa726",
        points: 10
    },
    {
        id: 6,
        title: "Biodiversity & Wildlife Conservation",
        topic: "Biodiversity",
        task: "Visit a nearby park or garden. Photograph at least 5 different species of plants or animals.",
        icon: "🦋",
        color: "#f3e5f5",
        borderColor: "#ab47bc",
        points: 10
    },
    {
        id: 7,
        title: "Sustainable Living & Green Lifestyle",
        topic: "Sustainable Consumption",
        task: "Go shopping and choose at least 3 eco-friendly products over regular ones. Take a photo of your eco-friendly choices.",
        icon: "🛍️",
        color: "#fce4ec",
        borderColor: "#ec407a",
        points: 10
    }
];

export default function ModulesScreen({ navigation }) {
    const { user } = useAuth();
    const [completedModules, setCompletedModules] = useState([]);
    const [pendingModules, setPendingModules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMySubmissions();
    }, []);

    const fetchMySubmissions = async () => {
        try {
            const res = await getMySubmissions(user._id);
            if (res?.submissions) {
                const approved = res.submissions
                    .filter(s => s.status === "approved")
                    .map(s => s.moduleNumber);
                const pending = res.submissions
                    .filter(s => s.status === "pending")
                    .map(s => s.moduleNumber);
                setCompletedModules(approved);
                setPendingModules(pending);
            }
        } catch (err) {
            console.log("Error fetching submissions:", err);
        } finally {
            setLoading(false);
        }
    };

    const getModuleStatus = (moduleId) => {
        if (completedModules.includes(moduleId)) return "completed";
        if (pendingModules.includes(moduleId)) return "pending";
        return "available";
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "completed": return { label: "✅ Completed", color: "#2e7d32", bg: "#e8f5e9" };
            case "pending": return { label: "⏳ Under Review", color: "#e65100", bg: "#fff3e0" };
            default: return { label: "📖 Start", color: "#1565c0", bg: "#e3f2fd" };
        }
    };

    const completedCount = completedModules.length;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Progress Header */}
                <View style={styles.progressCard}>
                    <Text style={styles.progressTitle}>Your Progress</Text>
                    <Text style={styles.progressCount}>
                        {completedCount} / 7 Modules Completed
                    </Text>

                    {/* Progress Bar */}
                    <View style={styles.progressBarBg}>
                        <View style={[
                            styles.progressBarFill,
                            { width: `${(completedCount / 7) * 100}%` }
                        ]} />
                    </View>

                    {completedCount === 7 && (
                        <View style={styles.completedBanner}>
                            <Text style={styles.completedBannerText}>
                                🏅 All modules completed! Special badge earned!
                            </Text>
                        </View>
                    )}
                </View>

                {/* Module List */}
                <Text style={styles.sectionTitle}>📚 Eco Modules</Text>

                {MODULES.map((module) => {
                    const status = getModuleStatus(module.id);
                    const statusStyle = getStatusStyle(status);
                    const isCompleted = status === "completed";

                    return (
                        <TouchableOpacity
                            key={module.id}
                            style={[
                                styles.moduleCard,
                                {
                                    backgroundColor: module.color,
                                    borderLeftColor: module.borderColor,
                                    opacity: isCompleted ? 0.85 : 1
                                }
                            ]}
                            onPress={() => navigation.navigate("Video", { module })}
                        >
                            {/* Module Header */}
                            <View style={styles.moduleHeader}>
                                <Text style={styles.moduleIcon}>{module.icon}</Text>
                                <View style={styles.moduleTitleBox}>
                                    <Text style={styles.moduleNumber}>Module {module.id}</Text>
                                    <Text style={styles.moduleTitle}>{module.title}</Text>
                                    <Text style={styles.moduleTopic}>📌 {module.topic}</Text>
                                </View>
                            </View>

                            {/* Footer */}
                            <View style={styles.moduleFooter}>
                                <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
                                    <Text style={[styles.statusText, { color: statusStyle.color }]}>
                                        {statusStyle.label}
                                    </Text>
                                </View>
                                <Text style={styles.modulePoints}>+{module.points} pts</Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9"
    },
    progressCard: {
        backgroundColor: "#2e7d32",
        margin: 16,
        borderRadius: 20,
        padding: 20
    },
    progressTitle: {
        color: "#a5d6a7",
        fontSize: 14,
        marginBottom: 4
    },
    progressCount: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 12
    },
    progressBarBg: {
        backgroundColor: "#1b5e20",
        borderRadius: 10,
        height: 10,
        overflow: "hidden"
    },
    progressBarFill: {
        backgroundColor: "#69f0ae",
        height: 10,
        borderRadius: 10
    },
    completedBanner: {
        backgroundColor: "#1b5e20",
        borderRadius: 10,
        padding: 10,
        marginTop: 12,
        alignItems: "center"
    },
    completedBannerText: {
        color: "#69f0ae",
        fontWeight: "bold",
        fontSize: 13
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        paddingHorizontal: 16,
        marginBottom: 12
    },
    moduleCard: {
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 16,
        padding: 16,
        borderLeftWidth: 5,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6
    },
    moduleHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 12
    },
    moduleIcon: {
        fontSize: 36,
        marginRight: 12
    },
    moduleTitleBox: {
        flex: 1
    },
    moduleNumber: {
        fontSize: 12,
        color: "#aaa",
        fontWeight: "600",
        marginBottom: 2
    },
    moduleTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 4
    },
    moduleTopic: {
        fontSize: 13,
        color: "#555"
    },
    moduleFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    statusPill: {
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 12
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600"
    },
    modulePoints: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#2e7d32"
    }
});