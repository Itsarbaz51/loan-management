
// "use client";

// import {
//   createContext,
//   useContext,
//   useEffect,
//   useState,
// } from "react";

// import {
//   api,
//   setAccessToken,
//   clearAccessToken,
// } from "../lib/api";

// const AuthContext = createContext(null);

// // Handles both { user: ... } and { data: { user: ... } }
// const normalizeResponse = (result) => {
//   return result?.data ?? result;
// };

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     let mounted = true;

//     const initialize = async () => {
//       try {
//         const response = await api("/auth/refresh", {
//           method: "POST",
//         });

//         const result = normalizeResponse(response);

//         if (!result?.accessToken || !result?.user) {
//           throw new Error("Invalid refresh response");
//         }

//         setAccessToken(result.accessToken);

//         if (mounted) {
//           setUser(result.user);
//         }
//       } catch (error) {
//         clearAccessToken();

//         if (mounted) {
//           setUser(null);
//         }

//         console.log("Session initialization:", error.message);
//       } finally {
//         if (mounted) {
//           setLoading(false);
//         }
//       }
//     };

//     initialize();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   const login = async (credentials) => {
//     const response = await api("/auth/login", {
//       method: "POST",
//       body: JSON.stringify(credentials),
//     });

//     // Important: Extract nested data
//     const result = normalizeResponse(response);

//     if (!result?.accessToken || !result?.user) {
//       throw new Error("Invalid login response from server");
//     }

//     setAccessToken(result.accessToken);
//     setUser(result.user);

//     return result;
//   };

//   const logout = async () => {
//     try {
//       await api("/auth/logout", {
//         method: "POST",
//       });
//     } catch (error) {
//       console.error("Logout error:", error);
//     } finally {
//       clearAccessToken();
//       setUser(null);
//       window.location.href = "/login";
//     }
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         loading,
//         login,
//         logout,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export const useAuth = () => {
//   const context = useContext(AuthContext);

//   if (!context) {
//     throw new Error("AuthProvider is missing");
//   }

//   return context;
// };
