import React, { useState, useRef } from "react";
import {
    View, Text, StyleSheet, TouchableOpacity,
    SafeAreaView, ScrollView, Alert
} from "react-native";
import YoutubeIframe from "react-native-youtube-iframe";

// YouTube video IDs for each module
// Replace these with your actual YouTube video IDs later
const MODULE_VIDEOS = {
    1: "C6YrPt1ygX8", // Environmental Basics
    2: "7o3EFSFAEFM", // Climate Change
    3: "v5xt12kW5mU", // Waste Management
    4: "QLOGvbSrIDk", // Water Conservation
    5: "Giek094C_l4", // Renewable Energy
    6: "GK_vRtHJZu4", // Biodiversity
    7: "5bVDpmzMICE"  // Sustainable Living
};

export default function VideoScreen({ navigation, route }) {
    const { module } = route.params;
    const [videoReady, setVideoReady] = useState(false);
    const [watched, setWatched] = useState(false);
    const [playing, setPlaying] = useState(false);

    const videoId = MODULE_VIDEOS[module.id];

    const handleVideoEnd = () => {
        setWatched(true);
        setPlaying(false);
    };

    const handleProceed = () => {
        if (!watched) {
            Alert.alert(
                "Watch Video First",
                "Please watch the full video before proceeding to the task.",
                [{ text: "OK" }]
            );
            return;
        }
        navigation.navigate("Task", { module });
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Module Info */}
                <View style={styles.moduleInfo}>
                    <Text style={styles.moduleNumber}>Module {module.id}</Text>
                    <Text style={styles.moduleTitle}>{module.title}</Text>
                    <Text style={styles.moduleTopic}>📌 {module.topic}</Text>
                </View>

                {/* Video Player */}
                <View style={styles.videoContainer}>
                    <YoutubeIframe
                        height={220}
                        videoId={videoId}
                        play={playing}
                        onReady={() => setVideoReady(true)}
                        onChangeState={(state) => {
                            if (state === "ended") {
                                handleVideoEnd();
                            }
                            if (state === "playing") {
                                setPlaying(true);
                            }
                        }}
                    />
                </View>

                {/* Watch Status */}
                <View style={styles.watchStatus}>
                    {watched ? (
                        <View style={styles.watchedBadge}>
                            <Text style={styles.watchedText}>
                                ✅ Video watched! You can now proceed to the task.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.notWatchedBadge}>
                            <Text style={styles.notWatchedText}>
                                ⚠️ Watch the full video to unlock the task
                            </Text>
                        </View>
                    )}
                </View>

                {/* About This Lesson */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>📖 About This Lesson</Text>
                    <Text style={styles.infoText}>
                        This module covers <Text style={styles.bold}>{module.topic}</Text> as
                        part of <Text style={styles.bold}>{module.title}</Text>. Watch the
                        full video to learn about this topic, then complete the real-world
                        task to earn <Text style={styles.bold}>{module.points} eco points</Text>.
                    </Text>
                </View>

                {/* Task Preview */}
                <View style={styles.taskPreview}>
                    <Text style={styles.taskPreviewTitle}>📋 Your Task</Text>
                    <Text style={styles.taskPreviewText}>{module.task}</Text>
                    <Text style={styles.taskNote}>
                        📸 You will need to upload a photo as proof of completion.
                    </Text>
                </View>

                {/* Proceed Button */}
                <TouchableOpacity
                    style={[
                        styles.proceedBtn,
                        !watched && styles.proceedBtnDisabled
                    ]}
                    onPress={handleProceed}
                >
                    <Text style={styles.proceedText}>
                        {watched ? "Proceed to Task →" : "🔒 Watch Video to Unlock Task"}
                    </Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9"
    },
    moduleInfo: {
        padding: 16,
        paddingBottom: 8
    },
    moduleNumber: {
        fontSize: 13,
        color: "#aaa",
        fontWeight: "600",
        marginBottom: 4
    },
    moduleTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#2e7d32",
        marginBottom: 4
    },
    moduleTopic: {
        fontSize: 14,
        color: "#555"
    },
    videoContainer: {
        backgroundColor: "#000",
        marginVertical: 12
    },
    watchStatus: {
        paddingHorizontal: 16,
        marginBottom: 12
    },
    watchedBadge: {
        backgroundColor: "#e8f5e9",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#66bb6a"
    },
    watchedText: {
        color: "#2e7d32",
        fontWeight: "600",
        fontSize: 14,
        textAlign: "center"
    },
    notWatchedBadge: {
        backgroundColor: "#fff3e0",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#ffa726"
    },
    notWatchedText: {
        color: "#e65100",
        fontWeight: "600",
        fontSize: 14,
        textAlign: "center"
    },
    infoCard: {
        backgroundColor: "#fff",
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 16,
        padding: 16,
        elevation: 2
    },
    infoTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 8
    },
    infoText: {
        fontSize: 14,
        color: "#555",
        lineHeight: 22
    },
    bold: {
        fontWeight: "bold",
        color: "#333"
    },
    taskPreview: {
        backgroundColor: "#e8f5e9",
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#a5d6a7"
    },
    taskPreviewTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#2e7d32",
        marginBottom: 8
    },
    taskPreviewText: {
        fontSize: 14,
        color: "#333",
        lineHeight: 22,
        marginBottom: 10
    },
    taskNote: {
        fontSize: 13,
        color: "#777",
        fontStyle: "italic"
    },
    proceedBtn: {
        backgroundColor: "#2e7d32",
        marginHorizontal: 16,
        marginBottom: 32,
        borderRadius: 14,
        padding: 16,
        alignItems: "center",
        elevation: 2
    },
    proceedBtnDisabled: {
        backgroundColor: "#bdbdbd"
    },
    proceedText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold"
    }
});