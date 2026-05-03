import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://10.18.129.200:5000/api";

// Helper to get saved token
const getToken = async () => {
    return await AsyncStorage.getItem("token");
};

/* =======================
   AUTH
======================= */
export const loginUser = async (email, password) => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });
    return res.json();
};

export const registerUser = async (data) => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return res.json();
};

/* =======================
   ACTIVITIES
======================= */
export const getActivities = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/activities`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

/* =======================
   BADGES
======================= */
export const getBadges = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/badges`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

/* =======================
   USERS
======================= */
export const getLeaderboard = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/users/leaderboard`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

export const getUserProfile = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

export const getAllStudents = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/users/leaderboard`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

/* =======================
   SUBMISSIONS (student)
======================= */
export const getMySubmissions = async (userId) => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/review/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

export const submitActivity = async (formData) => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/review/submit`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData  // FormData with image
    });
    return res.json();
};

/* =======================
   REVIEW (teacher)
======================= */
export const getPendingSubmissions = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/review/pending`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

export const getAllSubmissions = async () => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/review/all`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};

export const approveSubmission = async (id, feedback) => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/review/approve/${id}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ feedback })
    });
    return res.json();
};

export const rejectSubmission = async (id, feedback) => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/review/reject/${id}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ feedback })
    });
    return res.json();
};