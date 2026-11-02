import { Navigate } from "react-router-dom";
export default function ProtectedRoute({ children }) {
  const loggedIn = localStorage.getItem("admin") !== null;
  return loggedIn ? children : <Navigate to="/login" replace />;
}
