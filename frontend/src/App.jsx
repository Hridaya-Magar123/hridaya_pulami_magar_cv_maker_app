import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import SignUp from "./pages/SignUp.jsx";
import Login from "./pages/Login.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminTemplateDesigner from "./pages/AdminTemplateDesigner.jsx";
import CVEditor from "./pages/CVEditor.jsx";
import CVScoreChecker from "./pages/CVScoreChecker.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { DialogProvider } from "./context/DialogContext.jsx";

export default function App() {
  return (
    <DialogProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admindashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/template-designer"
            element={
              <ProtectedRoute>
                <AdminTemplateDesigner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/template-designer/:id"
            element={
              <ProtectedRoute>
                <AdminTemplateDesigner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editor/:id"
            element={
              <ProtectedRoute>
                <CVEditor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editor/new"
            element={
              <ProtectedRoute>
                <CVEditor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cv-score"
            element={
              <ProtectedRoute>
                <CVScoreChecker />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </DialogProvider>
  );
}