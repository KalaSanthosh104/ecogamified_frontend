import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { View, ActivityIndicator } from "react-native";

// Auth Screens
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";

// Student Screens
import HomeScreen from "./src/screens/HomeScreen";
import ActivitiesScreen from "./src/screens/ActivitiesScreen";
import BadgesScreen from "./src/screens/BadgesScreen";
import LeaderboardScreen from "./src/screens/LeaderboardScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import ModulesScreen from "./src/screens/ModulesScreen";
import VideoScreen from "./src/screens/VideoScreen";
import TaskScreen from "./src/screens/TaskScreen";

// Teacher Screens
import TeacherHomeScreen from "./src/screens/TeacherHomeScreen";
import SubmissionsScreen from "./src/screens/SubmissionsScreen";
import StudentsScreen from "./src/screens/StudentsScreen";

const Stack = createNativeStackNavigator();

function AppNavigator() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#2e7d32" />
            </View>
        );
    }

    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: "#2e7d32" },
                headerTintColor: "#fff",
                headerTitleStyle: { fontWeight: "bold" }
            }}
        >
            {!user ? (
                // Not logged in
                <>
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Register"
                        component={RegisterScreen}
                        options={{ headerShown: false }}
                    />
                </>
            ) : user.role === "teacher" ? (
                // Teacher screens
                <>
                    <Stack.Screen
                        name="TeacherHome"
                        component={TeacherHomeScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Submissions"
                        component={SubmissionsScreen}
                        options={{ title: "Student Submissions" }}
                    />
                    <Stack.Screen
                        name="Students"
                        component={StudentsScreen}
                        options={{ title: "All Students" }}
                    />
                    <Stack.Screen
                        name="Badges"
                        component={BadgesScreen}
                        options={{ title: "Badge Management" }}
                    />
                </>
            ) : (
                // Student screens
                <>
                    <Stack.Screen
                        name="Home"
                        component={HomeScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Modules"
                        component={ModulesScreen}
                        options={{ title: "Eco Modules" }}
                    />
                    <Stack.Screen
                        name="Video"
                        component={VideoScreen}
                        options={{ title: "Lesson Video" }}
                    />
                    <Stack.Screen
                        name="Task"
                        component={TaskScreen}
                        options={{ title: "Module Task" }}
                    />
                    <Stack.Screen
                        name="Activities"
                        component={ActivitiesScreen}
                        options={{ title: "Eco Activities" }}
                    />
                    <Stack.Screen
                        name="Badges"
                        component={BadgesScreen}
                        options={{ title: "My Badges" }}
                    />
                    <Stack.Screen
                        name="Leaderboard"
                        component={LeaderboardScreen}
                        options={{ title: "Leaderboard" }}
                    />
                    <Stack.Screen
                        name="Profile"
                        component={ProfileScreen}
                        options={{ title: "My Profile" }}
                    />
                </>
            )}
        </Stack.Navigator>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <NavigationContainer>
                <AppNavigator />
            </NavigationContainer>
        </AuthProvider>
    );
}