import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check if user is already logged in when app starts
    useEffect(() => {
        const loadUser = async () => {
            try {
                const savedToken = await AsyncStorage.getItem("token");
                const savedUser = await AsyncStorage.getItem("user");
                if (savedToken && savedUser) {
                    setToken(savedToken);
                    setUser(JSON.parse(savedUser));
                }
            } catch (err) {
                console.log("Error loading user:", err);
            } finally {
                setLoading(false);
            }
        };
        loadUser();
    }, []);

    // Call this after successful login/register
    const saveUser = async (userData, userToken) => {
        try {
            await AsyncStorage.setItem("token", userToken);
            await AsyncStorage.setItem("user", JSON.stringify(userData));
            setToken(userToken);
            setUser(userData);
        } catch (err) {
            console.log("Error saving user:", err);
        }
    };

    // Call this on logout
    const logout = async () => {
        try {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("user");
            setToken(null);
            setUser(null);
        } catch (err) {
            console.log("Error logging out:", err);
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, saveUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook — use this in any screen to get user/token
export const useAuth = () => useContext(AuthContext);