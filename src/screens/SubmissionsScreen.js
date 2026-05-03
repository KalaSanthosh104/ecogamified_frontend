import React, { useEffect, useState } from "react";
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    ActivityIndicator, SafeAreaView, RefreshControl,
    TextInput, Alert, Image, Modal
} from "react-native";
import { getPendingSubmissions, approveSubmission, rejectSubmission } from "../api/api";

export default function SubmissionsScreen() {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [feedback, setFeedback] = useState({});
    const [actionLoading, setActionLoading] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    const fetchSubmissions = async () => {
        try {
            setError(null);
            const res = await getPendingSubmissions();
            if (res?.success) {
                setSubmissions(res.submissions);
            } else {
                setError("Could not load submissions.");
            }
        } catch (err) {
            setError("Could not connect to server.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchSubmissions();
    };

    const handleApprove = async (id) => {
        const teacherFeedback = feedback[id] || "Great work!";
        Alert.alert(
            "Approve Submission",
            `Approve this submission with feedback: "${teacherFeedback}"?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Approve ✅",
                    onPress: async () => {
                        setActionLoading(id);
                        try {
                            const res = await approveSubmission(id, teacherFeedback);
                            if (res.success) {
                                setSubmissions(prev => prev.filter(s => s._id !== id));
                                Alert.alert("✅ Approved", "Points added to student!");
                            } else {
                                Alert.alert("Error", res.error || "Something went wrong");
                            }
                        } catch (err) {
                            Alert.alert("Error", "Could not connect to server.");
                        } finally {
                            setActionLoading(null);
                        }
                    }
                }
            ]
        );
    };

    const handleReject = async (id) => {
        const teacherFeedback = feedback[id];
        if (!teacherFeedback || teacherFeedback.trim() === "") {
            Alert.alert("Feedback Required", "Please add feedback before rejecting so the student knows what to fix.");
            return;
        }
        Alert.alert(
            "Reject Submission",
            "Are you sure you want to reject this submission?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Reject ❌",
                    style: "destructive",
                    onPress: async () => {
                        setActionLoading(id + "_reject");
                        try {
                            const res = await rejectSubmission(id, teacherFeedback);
                            if (res.success) {
                                setSubmissions(prev => prev.filter(s => s._id !== id));
                                Alert.alert("Rejected", "Student will be notified.");
                            } else {
                                Alert.alert("Error", res.error || "Something went wrong");
                            }
                        } catch (err) {
                            Alert.alert("Error", "Could not connect to server.");
                        } finally {
                            setActionLoading(null);
                        }
                    }
                }
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#2e7d32" />
                <Text style={styles.loadingText}>Loading submissions...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>😕</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={fetchSubmissions}>
                    <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (submissions.length === 0) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorEmoji}>🎉</Text>
                <Text style={styles.errorText}>No pending submissions!</Text>
                <Text style={styles.subText}>All caught up.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>

            {/* Image Preview Modal */}
            <Modal
                visible={!!selectedImage}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedImage(null)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.modalClose}
                        onPress={() => setSelectedImage(null)}
                    >
                        <Text style={styles.modalCloseText}>✕ Close</Text>
                    </TouchableOpacity>
                    {selectedImage && (
                        <Image
                            source={{ uri: selectedImage }}
                            style={styles.fullImage}
                            resizeMode="contain"
                        />
                    )}
                </View>
            </Modal>

            <FlatList
                data={submissions}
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
                    <Text style={styles.headerText}>
                        📋 Pending Submissions ({submissions.length})
                    </Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>

                        {/* Student Info */}
                        <View style={styles.studentRow}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {item.userId?.name?.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                            <View style={styles.studentInfo}>
                                <Text style={styles.studentName}>{item.userId?.name}</Text>
                                <Text style={styles.studentEmail}>{item.userId?.email}</Text>
                                <Text style={styles.studentSchool}>{item.userId?.school}</Text>
                            </View>
                            <View style={styles.modulePill}>
                                <Text style={styles.moduleText}>
                                    M{item.moduleNumber || "?"}
                                </Text>
                            </View>
                        </View>

                        {/* Activity Info */}
                        <View style={styles.activityRow}>
                            <Text style={styles.activityLabel}>Activity:</Text>
                            <Text style={styles.activityName}>
                                {item.activityId?.title || "Unknown Activity"}
                            </Text>
                        </View>

                        {/* Submitted Date */}
                        <Text style={styles.submittedDate}>
                            📅 Submitted: {new Date(item.completedAt).toLocaleDateString("en-IN", {
                                day: "numeric", month: "short", year: "numeric"
                            })}
                        </Text>

                        {/* Proof Image */}
                        {item.proofImage ? (
                            <TouchableOpacity onPress={() => setSelectedImage(item.proofImage)}>
                                <Image
                                    source={{ uri: item.proofImage }}
                                    style={styles.proofImage}
                                    resizeMode="cover"
                                />
                                <Text style={styles.tapToView}>Tap to view full image</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={styles.noImage}>
                                <Text style={styles.noImageText}>📷 No image submitted</Text>
                            </View>
                        )}

                        {/* Feedback Input */}
                        <TextInput
                            style={styles.feedbackInput}
                            placeholder="Add feedback for student (required for rejection)..."
                            placeholderTextColor="#aaa"
                            value={feedback[item._id] || ""}
                            onChangeText={(text) =>
                                setFeedback(prev => ({ ...prev, [item._id]: text }))
                            }
                            multiline
                        />

                        {/* Action Buttons */}
                        <View style={styles.actionRow}>
                            <TouchableOpacity
                                style={styles.rejectBtn}
                                onPress={() => handleReject(item._id)}
                                disabled={actionLoading === item._id + "_reject"}
                            >
                                {actionLoading === item._id + "_reject"
                                    ? <ActivityIndicator color="#c62828" size="small" />
                                    : <Text style={styles.rejectText}>❌ Reject</Text>
                                }
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.approveBtn}
                                onPress={() => handleApprove(item._id)}
                                disabled={actionLoading === item._id}
                            >
                                {actionLoading === item._id
                                    ? <ActivityIndicator color="#fff" size="small" />
                                    : <Text style={styles.approveText}>✅ Approve</Text>
                                }
                            </TouchableOpacity>
                        </View>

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
        color: "#555",
        textAlign: "center",
        fontWeight: "600"
    },
    subText: {
        fontSize: 13,
        color: "#aaa",
        marginTop: 4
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
        fontSize: 18,
        fontWeight: "bold",
        color: "#2e7d32",
        marginBottom: 16
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8
    },
    studentRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12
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
    studentInfo: {
        flex: 1
    },
    studentName: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#333"
    },
    studentEmail: {
        fontSize: 12,
        color: "#777"
    },
    studentSchool: {
        fontSize: 12,
        color: "#aaa"
    },
    modulePill: {
        backgroundColor: "#e8f5e9",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#2e7d32"
    },
    moduleText: {
        color: "#2e7d32",
        fontWeight: "bold",
        fontSize: 13
    },
    activityRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6
    },
    activityLabel: {
        fontSize: 13,
        color: "#aaa",
        marginRight: 6
    },
    activityName: {
        fontSize: 13,
        fontWeight: "600",
        color: "#333",
        flex: 1
    },
    submittedDate: {
        fontSize: 12,
        color: "#aaa",
        marginBottom: 12
    },
    proofImage: {
        width: "100%",
        height: 180,
        borderRadius: 12,
        marginBottom: 6
    },
    tapToView: {
        fontSize: 11,
        color: "#2e7d32",
        textAlign: "center",
        marginBottom: 12
    },
    noImage: {
        backgroundColor: "#f5f5f5",
        borderRadius: 12,
        padding: 20,
        alignItems: "center",
        marginBottom: 12
    },
    noImageText: {
        color: "#aaa",
        fontSize: 13
    },
    feedbackInput: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        padding: 12,
        fontSize: 14,
        color: "#333",
        backgroundColor: "#fafafa",
        minHeight: 70,
        textAlignVertical: "top",
        marginBottom: 12
    },
    actionRow: {
        flexDirection: "row",
        gap: 10
    },
    rejectBtn: {
        flex: 1,
        backgroundColor: "#ffebee",
        borderRadius: 10,
        padding: 12,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ef9a9a"
    },
    rejectText: {
        color: "#c62828",
        fontWeight: "bold",
        fontSize: 14
    },
    approveBtn: {
        flex: 1,
        backgroundColor: "#2e7d32",
        borderRadius: 10,
        padding: 12,
        alignItems: "center"
    },
    approveText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 14
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.9)",
        justifyContent: "center",
        alignItems: "center"
    },
    modalClose: {
        position: "absolute",
        top: 50,
        right: 20,
        zIndex: 10
    },
    modalCloseText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600"
    },
    fullImage: {
        width: "100%",
        height: "80%"
    }
});