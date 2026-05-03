import React, { useState } from "react";
import {
    View, Text, StyleSheet, TouchableOpacity,
    SafeAreaView, ScrollView, Image, Alert,
    ActivityIndicator
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { submitActivity } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function TaskScreen({ navigation, route }) {
    const { module } = route.params;
    const { user } = useAuth();
    const [image, setImage] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const pickImage = async () => {
        // Ask permission
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
            Alert.alert(
                "Permission Required",
                "Please allow access to your photo library to upload proof."
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const takePhoto = async () => {
        // Ask camera permission
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
            Alert.alert(
                "Permission Required",
                "Please allow camera access to take a photo."
            );
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const handleSubmit = async () => {
        if (!image) {
            Alert.alert("Photo Required", "Please upload or take a photo as proof of task completion.");
            return;
        }

        Alert.alert(
            "Submit Task",
            "Are you sure you want to submit this task for teacher review?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Submit",
                    onPress: async () => {
                        setSubmitting(true);
                        try {
                            // Build FormData
                            const formData = new FormData();
                            formData.append("userId", user._id);
                            formData.append("moduleNumber", module.id);
                            formData.append("proofImage", {
                                uri: image.uri,
                                type: "image/jpeg",
                                name: `module_${module.id}_proof.jpg`
                            });

                            const res = await submitActivity(formData);

                            if (res.success) {
                                setSubmitted(true);
                            } else {
                                Alert.alert("Error", res.error || "Submission failed. Try again.");
                            }
                        } catch (err) {
                            Alert.alert("Error", "Could not connect to server.");
                        } finally {
                            setSubmitting(false);
                        }
                    }
                }
            ]
        );
    };

    // Success Screen
    if (submitted) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.successContainer}>
                    <Text style={styles.successEmoji}>🎉</Text>
                    <Text style={styles.successTitle}>Task Submitted!</Text>
                    <Text style={styles.successText}>
                        Your proof has been submitted for Module {module.id}.
                        Your teacher will review it and award you points soon!
                    </Text>
                    <View style={styles.successInfo}>
                        <Text style={styles.successInfoText}>⏳ Status: Under Review</Text>
                        <Text style={styles.successInfoText}>🌱 Points: +{module.points} (after approval)</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation.navigate("Modules")}
                    >
                        <Text style={styles.backBtnText}>Back to Modules</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
            >
                {/* Module Badge */}
                <View style={styles.moduleBadge}>
                    <Text style={styles.moduleBadgeText}>
                        {module.icon} Module {module.id} — {module.title}
                    </Text>
                </View>

                {/* Task Card */}
                <View style={styles.taskCard}>
                    <Text style={styles.taskTitle}>📋 Your Task</Text>
                    <Text style={styles.taskText}>{module.task}</Text>
                </View>

                {/* Points Info */}
                <View style={styles.pointsInfo}>
                    <Text style={styles.pointsInfoText}>
                        🌱 Complete this task to earn <Text style={styles.pointsBold}>+{module.points} eco points</Text>
                    </Text>
                </View>

                {/* Upload Section */}
                <Text style={styles.uploadTitle}>📸 Upload Proof Photo</Text>
                <Text style={styles.uploadSubtitle}>
                    Take a photo or choose from your gallery as proof of task completion.
                </Text>

                {/* Image Preview */}
                {image ? (
                    <View style={styles.imagePreviewBox}>
                        <Image
                            source={{ uri: image.uri }}
                            style={styles.imagePreview}
                            resizeMode="cover"
                        />
                        <TouchableOpacity
                            style={styles.removeImage}
                            onPress={() => setImage(null)}
                        >
                            <Text style={styles.removeImageText}>✕ Remove</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.uploadButtons}>
                        <TouchableOpacity
                            style={styles.uploadBtn}
                            onPress={takePhoto}
                        >
                            <Text style={styles.uploadBtnIcon}>📷</Text>
                            <Text style={styles.uploadBtnText}>Take Photo</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.uploadBtn}
                            onPress={pickImage}
                        >
                            <Text style={styles.uploadBtnIcon}>🖼️</Text>
                            <Text style={styles.uploadBtnText}>Choose from Gallery</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Submit Button */}
                <TouchableOpacity
                    style={[
                        styles.submitBtn,
                        (!image || submitting) && styles.submitBtnDisabled
                    ]}
                    onPress={handleSubmit}
                    disabled={!image || submitting}
                >
                    {submitting
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.submitBtnText}>
                            {image ? "Submit for Review 🚀" : "📸 Add Photo First"}
                        </Text>
                    }
                </TouchableOpacity>

                {/* Note */}
                <Text style={styles.note}>
                    ℹ️ Your submission will be reviewed by your teacher. Points will be
                    added to your account once approved.
                </Text>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9"
    },
    scroll: {
        padding: 16,
        paddingBottom: 40
    },
    moduleBadge: {
        backgroundColor: "#2e7d32",
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        alignItems: "center"
    },
    moduleBadgeText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 14
    },
    taskCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        elevation: 2,
        borderLeftWidth: 4,
        borderLeftColor: "#2e7d32"
    },
    taskTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 8
    },
    taskText: {
        fontSize: 14,
        color: "#555",
        lineHeight: 22
    },
    pointsInfo: {
        backgroundColor: "#e8f5e9",
        borderRadius: 12,
        padding: 12,
        marginBottom: 20,
        alignItems: "center"
    },
    pointsInfoText: {
        fontSize: 14,
        color: "#555"
    },
    pointsBold: {
        fontWeight: "bold",
        color: "#2e7d32"
    },
    uploadTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 6
    },
    uploadSubtitle: {
        fontSize: 13,
        color: "#777",
        marginBottom: 16,
        lineHeight: 18
    },
    uploadButtons: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 20
    },
    uploadBtn: {
        flex: 1,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        alignItems: "center",
        elevation: 2,
        borderWidth: 1.5,
        borderColor: "#c8e6c9",
        borderStyle: "dashed"
    },
    uploadBtnIcon: {
        fontSize: 32,
        marginBottom: 8
    },
    uploadBtnText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#2e7d32",
        textAlign: "center"
    },
    imagePreviewBox: {
        marginBottom: 20,
        borderRadius: 16,
        overflow: "hidden",
        elevation: 2
    },
    imagePreview: {
        width: "100%",
        height: 220,
        borderRadius: 16
    },
    removeImage: {
        backgroundColor: "#ffebee",
        padding: 10,
        alignItems: "center"
    },
    removeImageText: {
        color: "#c62828",
        fontWeight: "600",
        fontSize: 13
    },
    submitBtn: {
        backgroundColor: "#2e7d32",
        borderRadius: 14,
        padding: 16,
        alignItems: "center",
        marginBottom: 16,
        elevation: 2
    },
    submitBtnDisabled: {
        backgroundColor: "#bdbdbd"
    },
    submitBtnText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold"
    },
    note: {
        fontSize: 12,
        color: "#aaa",
        textAlign: "center",
        lineHeight: 18
    },
    successContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 32
    },
    successEmoji: {
        fontSize: 72,
        marginBottom: 16
    },
    successTitle: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#2e7d32",
        marginBottom: 12
    },
    successText: {
        fontSize: 15,
        color: "#555",
        textAlign: "center",
        lineHeight: 22,
        marginBottom: 24
    },
    successInfo: {
        backgroundColor: "#e8f5e9",
        borderRadius: 16,
        padding: 16,
        width: "100%",
        marginBottom: 24,
        gap: 8
    },
    successInfoText: {
        fontSize: 14,
        color: "#2e7d32",
        fontWeight: "600"
    },
    backBtn: {
        backgroundColor: "#2e7d32",
        borderRadius: 14,
        paddingHorizontal: 32,
        paddingVertical: 14
    },
    backBtnText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold"
    }
});