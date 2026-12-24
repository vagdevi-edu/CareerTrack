
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore existing login session
    useEffect(() => {
        const verifyUser = async () => {
            const token = localStorage.getItem("careertrack_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await API.get("/auth/me");
                setUser(response.data.user);
            } catch (error) {
                localStorage.removeItem("careertrack_token");
                localStorage.removeItem("careertrack_user");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    // Login
    const login = async (email, password) => {
        const response = await API.post("/auth/login", {
            email,
            password
        });

        const { token, user } = response.data;

        localStorage.setItem("careertrack_token", token);
        localStorage.setItem(
            "careertrack_user",
            JSON.stringify(user)
        );

        setUser(user);

        return user;
    };

    // Student registration
    const register = async (fullName, email, password) => {
        const response = await API.post("/auth/register", {
            fullName,
            email,
            password
        });

        const { token, user } = response.data;

        localStorage.setItem("careertrack_token", token);
        localStorage.setItem(
            "careertrack_user",
            JSON.stringify(user)
        );

        setUser(user);

        return user;
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("careertrack_token");
        localStorage.removeItem("careertrack_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                isAuthenticated: Boolean(user),
                isAdmin: user?.role === "admin",
                isStudent: user?.role === "student"
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom authentication hook
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};
