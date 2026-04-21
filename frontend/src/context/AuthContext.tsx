// "use client";
// import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
// import axios from "axios";
// import { User, AuthContextType } from "@/types";

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider = ({ children }: { children: ReactNode }) => {
//     const [user, setUser] = useState<User | null>(null);
//     const [token, setToken] = useState<string | null>(null);
//     const [loading, setLoading] = useState(true);

//     useEffect(() => {
//         const savedToken = localStorage.getItem("token");
//         const savedUser = localStorage.getItem("user");
//         if (savedToken && savedUser) {
//             setToken(savedToken);
//             setUser(JSON.parse(savedUser));
//         }
//         setLoading(false);
//     }, []);

//     const login = async (email: string, password: string) => {
//         try {
//             const res = await axios.post("http://localhost:8000/api/v1/auth/login", { email, password });
//             const { access_token, user: userData } = res.data;

//             setToken(access_token);
//             setUser(userData);

//             localStorage.setItem("token", access_token);
//             localStorage.setItem("user", JSON.stringify(userData));

//             return { success: true };
//         } catch (err: any) {
//             return {
//                 success: false,
//                 message: err.response?.data?.detail || "An error occurred during login"
//             };
//         }
//     };

//     const logout = () => {
//         setToken(null);
//         setUser(null);
//         localStorage.removeItem("token");
//         localStorage.removeItem("user");
//     };

//     return (
//         <AuthContext.Provider value={{ user, token, login, logout, loading }}>
//             {children}
//         </AuthContext.Provider>
//     );
// };

// export const useAuth = () => {
//     const context = useContext(AuthContext);
//     if (context === undefined) {
//         throw new Error("useAuth must be used within an AuthProvider");
//     }
//     return context;
// };