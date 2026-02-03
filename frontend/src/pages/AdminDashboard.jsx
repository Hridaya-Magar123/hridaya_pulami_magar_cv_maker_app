import React, { useEffect, useState } from 'react';
import DashboardLayout from "../components/DashboardLayout.jsx";
import { getAnalytics } from '../api';
import { Users, FileText, BarChart3, Loader2, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ userCount: 0, cvCount: 0, avgScore: 0 });
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchAnalytics();
    fetchUsers();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data } = await getAnalytics();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch analytics", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure? This will delete the user and their CVs.")) {
      try {
        const token = localStorage.getItem("token");
        await fetch(`http://localhost:5000/api/admin/users/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        setUsers(users.filter(u => u._id !== id));
        fetchAnalytics(); // Refresh stats
      } catch (error) {
        console.error("Failed to delete user", error);
      }
    }
  };

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const StatCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className={`bg-white border rounded-xl p-6 shadow-sm flex items-center space-x-4 border-l-4 ${colorClass}`}>
      <div className="p-3 bg-gray-50 rounded-full">
        <Icon size={24} className="text-gray-700" />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      </div>
    </div>
  );

  return (
    <DashboardLayout role="admin">
      <div className="flex flex-col gap-8 h-full p-6">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
            <p className="text-gray-500">System Overview and Analytics</p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === "overview" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === "users" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Users
            </button>
          </div>
        </header>

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-8 animate-fade-in-up">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard
                    title="Total Users"
                    value={stats.userCount}
                    icon={Users}
                    colorClass="border-blue-500"
                  />
                  <StatCard
                    title="Total CVs Created"
                    value={stats.cvCount}
                    icon={FileText}
                    colorClass="border-green-500"
                  />
                  <StatCard
                    title="Average CV Score"
                    value={stats.avgScore}
                    icon={BarChart3}
                    colorClass="border-purple-500"
                  />
                </div>
                <div className="bg-white p-6 rounded-xl border shadow-sm">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Admin Profile</h3>
                  <div className="grid grid-cols-2 gap-4 max-w-md">
                    <div className="text-gray-500">Username:</div>
                    <div className="font-medium text-gray-800">{storedUser.username || "Admin"}</div>

                    <div className="text-gray-500">Email:</div>
                    <div className="font-medium text-gray-800">{storedUser.email || "admin@example.com"}</div>

                    <div className="text-gray-500">Role:</div>
                    <div className="font-medium text-blue-600">System Administrator</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "users" && (
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden animate-fade-in-up">
                <div className="p-6 border-b">
                  <h3 className="text-xl font-bold text-gray-800">User Management</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="p-4 font-semibold text-gray-600">Username</th>
                        <th className="p-4 font-semibold text-gray-600">Email</th>
                        <th className="p-4 font-semibold text-gray-600">Role</th>
                        <th className="p-4 font-semibold text-gray-600">Joined</th>
                        <th className="p-4 font-semibold text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {users.map(user => (
                        <tr key={user._id} className="hover:bg-gray-50 transition">
                          <td className="p-4 font-medium text-gray-800">{user.username}</td>
                          <td className="p-4 text-gray-600">{user.email}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="p-4 text-gray-500 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td className="p-4">
                            {user.role !== 'admin' && (
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                                title="Delete User"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && (
                    <div className="p-8 text-center text-gray-500">No users found.</div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
