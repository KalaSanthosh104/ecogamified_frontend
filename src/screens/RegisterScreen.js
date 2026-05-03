import React, { useState } from "react";
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView,
    Platform, ScrollView
} from "react-native";
import { registerUser } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterScreen({ navigation }) {
    const { saveUser } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [school, setSchool] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password || !school) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const res = await registerUser({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                school: school.trim()
            });

            if (res.success) {
                await saveUser(res.user, res.token);
                // Navigation happens automatically via AppNavigator
            } else {
                Alert.alert("Registration Failed", res.error || "Something went wrong");
            }
        } catch (err) {
            Alert.alert("Error", "Could not connect to server. Make sure backend is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.emoji}>🌿</Text>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join the EcoGamified community</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your full name"
                        placeholderTextColor="#aaa"
                        value={name}
                        onChangeText={setName}
                    />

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
                        placeholder="Minimum 6 characters"
                        placeholderTextColor="#aaa"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <Text style={styles.label}>School</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your school name"
                        placeholderTextColor="#aaa"
                        value={school}
                        onChangeText={setSchool}
                    />

                    <TouchableOpacity
                        style={styles.button}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.buttonText}>Create Account</Text>
                        }
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                        <Text style={styles.link}>Already have an account? Login</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: "#f1f8e9",
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 40
    },
    header: {
        alignItems: "center",
        marginBottom: 32
    },
    emoji: {
        fontSize: 60,
        marginBottom: 10
    },
    title: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#2e7d32"
    },
    subtitle: {
        fontSize: 15,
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