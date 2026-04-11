import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
    const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");

    // Checking if user exists
    if (!storedUser || !storedUser.username) {
        return <Navigate to="/login" replace />;
    }

    return children;
}