import React, { useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from "react-native";
import { loginUser } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
    const { saveUser } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        setLoading(true);
        try {
            const res = await loginUser(email.trim().toLowerCase(), password);

            if (res.success) {
                await saveUser(res.user, res.token);
                // Navigation happens automatically via AppNavigator
            } else {
                Alert.alert("Login Failed", res.error || "Something went wrong");
            }
        } catch (err) {
            Alert.alert("Error", "Could not connect to server. Make sure backend is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.emoji}>🌱</Text>
                <Text style={styles.title}>EcoGamified</Text>
                <Text style={styles.subtitle}>Log in to continue</Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor="#aaa"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Password</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor="#aaa"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.buttonText}>Login</Text>
                    }
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                    <Text style={styles.link}>Don't have an account? Register</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f8e9",
        justifyContent: "center",
        paddingHorizontal: 24
    },
    header: {
        alignItems: "center",
        marginBottom: 40
    },
    emoji: {
        fontSize: 60,
        marginBottom: 10
    },
    title: {
        fontSize: 32,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    subtitle: {
        fontSize: 16,
        color: "#777",
        marginTop: 4
    },
    form: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 24,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginBottom: 6,
        marginTop: 12
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        padding: 12,
        fontSize: 15,
        color: "#333",
        backgroundColor: "#fafafa"
    },
    button: {
        backgroundColor: "#2e7d32",
        borderRadius: 10,
        padding: 14,
        alignItems: "center",
        marginTop: 24
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold"
    },
    link: {
        textAlign: "center",
        color: "#2e7d32",
        marginTop: 16,
        fontSize: 14
    }
});