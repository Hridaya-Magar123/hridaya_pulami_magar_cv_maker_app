import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

export default function DashboardLayout({ role = "user", children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfile, setShowProfile] = useState(false);
  const [activeSection, setActiveSection] = useState("Home");

  useEffect(() => {
    if (location.pathname === "/cv-score") setActiveSection("CV AI Score");
    else if (location.pathname === "/dashboard" || location.pathname === "/admindashboard") setActiveSection("Home");
  }, [location.pathname]);

  const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");

  const sections = ["Home"];
  if (role === "user") {
    sections.push("CV AI Score");
  }

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    navigate("/");
  };

  const handleNavClick = (s) => {
    setActiveSection(s);
    setShowProfile(false);
    if (s === "Home") navigate(role === "admin" ? "/admindashboard" : "/dashboard");
    if (s === "CV AI Score") navigate("/cv-score");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-100 to-blue-200 flex items-center justify-center px-6 py-10">
      <div className="w-[90vw] h-[90vh] bg-white shadow-2xl rounded-3xl p-6 flex relative">
        <aside className="w-64 pr-6 border-r border-gray-100 flex flex-col">
          <h2 className="text-2xl font-bold text-blue-700 mb-6">Dashboard</h2>

          <nav className="flex flex-col gap-2">
            {sections.map((s) => (
              <button
                key={s}
                onClick={() => handleNavClick(s)}
                className={`text-left px-4 py-2 rounded-lg hover:bg-blue-50 ${activeSection === s ? "bg-blue-50" : ""
                  }`}
              >
                {s}
              </button>
            ))}
          </nav>

          <div className="mt-auto">
            <button
              onClick={() => setShowProfile((v) => !v)}
              className="w-full text-left px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Profile
            </button>

            {showProfile && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                <div className="text-sm text-gray-700 mb-2 font-semibold">
                  User Details
                </div>
                <div className="text-sm text-gray-600">
                  Username: {storedUser.username || "-"}
                </div>
                {storedUser.email && (
                  <div className="text-sm text-gray-600">
                    Email: {storedUser.email}
                  </div>
                )}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={handleLogout}
                    className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    Logout
                  </button>
                  <button
                    onClick={() => setShowProfile(false)}
                    className="px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        <main className="flex-1 pl-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}