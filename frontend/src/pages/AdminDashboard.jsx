import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from "../components/DashboardLayout.jsx";
import { getAnalytics, getUsers, getTemplates, deleteTemplate, toggleTemplate } from '../api';
import { Users, FileText, BarChart3, Loader2, Trash2, Plus, Edit3, Layout, ToggleLeft, ToggleRight, Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ userCount: 0, cvCount: 0, avgScore: 0 });
  const [loading, setLoading] = useState(true);

  // Users state with pagination
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const USERS_PER_PAGE = 8;

  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers(currentPage, searchQuery);
    }
  }, [activeTab, currentPage, searchQuery]);

  useEffect(() => {
    if (activeTab === "templates") {
      fetchTemplates();
    }
  }, [activeTab]);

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

  const fetchUsers = async (page, search) => {
    setUsersLoading(true);
    try {
      const { data } = await getUsers(page, USERS_PER_PAGE, search);
      setUsers(data.users);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);
      setTotalUsers(data.totalUsers);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchTemplates = async () => {
    setTemplatesLoading(true);
    try {
      const { data } = await getTemplates();
      setTemplates(data);
    } catch (error) {
      console.error("Failed to fetch templates", error);
    } finally {
      setTemplatesLoading(false);
    }
  };

  // Debounced search
  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure? This will delete the user and their CVs.")) {
      try {
        const token = sessionStorage.getItem("token");
        const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
        await fetch(`${baseUrl}/admin/users/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        // Refetch current page
        fetchUsers(currentPage, searchQuery);
        fetchAnalytics();
      } catch (error) {
        console.error("Failed to delete user", error);
      }
    }
  };

  const handleDeleteTemplate = async (id) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
      try {
        await deleteTemplate(id);
        setTemplates(templates.filter(t => t._id !== id));
      } catch (error) {
        console.error("Failed to delete template", error);
      }
    }
  };

  const handleToggleTemplate = async (id) => {
    try {
      const { data } = await toggleTemplate(id);
      setTemplates(templates.map(t => t._id === id ? data : t));
    } catch (error) {
      console.error("Failed to toggle template", error);
    }
  };

  const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");

  const LAYOUT_LABELS = {
    modern: { label: "Modern", color: "bg-blue-100 text-blue-700" },
    classic: { label: "Classic", color: "bg-amber-100 text-amber-700" },
    vibrant: { label: "Vibrant", color: "bg-pink-100 text-pink-700" },
    minimal: { label: "Minimal", color: "bg-gray-100 text-gray-700" },
    executive: { label: "Executive", color: "bg-purple-100 text-purple-700" },
  };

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

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <DashboardLayout role="admin">
      <div className="flex flex-col gap-8 h-full p-6">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
            <p className="text-gray-500">System Overview and Analytics</p>
          </div>
          <div className="flex space-x-2">
            {["overview", "users", "templates"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg font-medium transition capitalize ${activeTab === tab ? "bg-blue-600 text-white shadow-sm" : "bg-white text-gray-600 hover:bg-gray-50 border"}`}
              >
                {tab === "templates" ? "CV Templates" : tab}
              </button>
            ))}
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
                {/* Header with Search */}
                <div className="p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">User Management</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {totalUsers} total user{totalUsers !== 1 ? "s" : ""} · Page {currentPage} of {totalPages}
                    </p>
                  </div>
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={handleSearchChange}
                      placeholder="Search by name or email..."
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 transition"
                    />
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  {usersLoading ? (
                    <div className="flex justify-center p-12">
                      <Loader2 className="animate-spin text-blue-600" size={28} />
                    </div>
                  ) : users.length === 0 ? (
                    <div className="p-12 text-center">
                      <Users className="mx-auto text-gray-300 mb-3" size={40} />
                      <p className="text-gray-500 font-medium">
                        {searchQuery ? `No users found matching "${searchQuery}"` : "No users found."}
                      </p>
                      {searchQuery && (
                        <button
                          onClick={() => { setSearchInput(""); setSearchQuery(""); }}
                          className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  ) : (
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="p-4 font-semibold text-gray-600 text-sm">#</th>
                          <th className="p-4 font-semibold text-gray-600 text-sm">Username</th>
                          <th className="p-4 font-semibold text-gray-600 text-sm">Email</th>
                          <th className="p-4 font-semibold text-gray-600 text-sm">Role</th>
                          <th className="p-4 font-semibold text-gray-600 text-sm">Joined</th>
                          <th className="p-4 font-semibold text-gray-600 text-sm">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {users.map((user, idx) => (
                          <tr key={user._id} className="hover:bg-gray-50/80 transition">
                            <td className="p-4 text-gray-400 text-sm font-medium">
                              {(currentPage - 1) * USERS_PER_PAGE + idx + 1}
                            </td>
                            <td className="p-4 font-medium text-gray-800">{user.username}</td>
                            <td className="p-4 text-gray-600">{user.email}</td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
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
                  )}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && !usersLoading && users.length > 0 && (
                  <div className="px-6 py-4 border-t bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-sm text-gray-500">
                      Showing {(currentPage - 1) * USERS_PER_PAGE + 1}–{Math.min(currentPage * USERS_PER_PAGE, totalUsers)} of {totalUsers} users
                    </p>
                    <div className="flex items-center space-x-1">
                      {/* First Page */}
                      <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg text-gray-500 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition border border-transparent hover:border-gray-200"
                        title="First page"
                      >
                        <ChevronsLeft size={16} />
                      </button>
                      {/* Previous */}
                      <button
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg text-gray-500 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition border border-transparent hover:border-gray-200"
                        title="Previous page"
                      >
                        <ChevronLeft size={16} />
                      </button>

                      {/* Page Numbers */}
                      {getPageNumbers().map((pageNum, idx) => (
                        pageNum === "..." ? (
                          <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 text-sm">…</span>
                        ) : (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`min-w-[36px] h-9 rounded-lg text-sm font-medium transition border ${
                              currentPage === pageNum
                                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                : "text-gray-600 hover:bg-white hover:text-gray-800 border-transparent hover:border-gray-200"
                            }`}
                          >
                            {pageNum}
                          </button>
                        )
                      ))}

                      {/* Next */}
                      <button
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg text-gray-500 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition border border-transparent hover:border-gray-200"
                        title="Next page"
                      >
                        <ChevronRight size={16} />
                      </button>
                      {/* Last */}
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg text-gray-500 hover:bg-white hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition border border-transparent hover:border-gray-200"
                        title="Last page"
                      >
                        <ChevronsRight size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "templates" && (
              <div className="animate-fade-in-up space-y-6">
                {/* Header with Create button */}
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">CV Templates</h3>
                    <p className="text-sm text-gray-500 mt-1">Design and manage reusable CV templates for your users</p>
                  </div>
                  <button
                    onClick={() => navigate('/admin/template-designer')}
                    className="flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium shadow-sm"
                  >
                    <Plus size={18} className="mr-2" />
                    Create New Template
                  </button>
                </div>

                {templatesLoading ? (
                  <div className="flex justify-center p-12">
                    <Loader2 className="animate-spin text-blue-600" size={32} />
                  </div>
                ) : templates.length === 0 ? (
                  <div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-16 text-center">
                    <Layout size={48} className="mx-auto text-gray-300 mb-4" />
                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No templates yet</h4>
                    <p className="text-gray-400 mb-6">Create your first CV template to get started</p>
                    <button
                      onClick={() => navigate('/admin/template-designer')}
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                      Create Template
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {templates.map(template => {
                      const layoutInfo = LAYOUT_LABELS[template.layout] || LAYOUT_LABELS.modern;
                      return (
                        <div key={template._id} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition overflow-hidden group">
                          {/* Color bar */}
                          <div className="h-2" style={{ backgroundColor: template.themeColor }} />

                          <div className="p-5">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-gray-800 truncate">{template.name}</h4>
                                {template.description && (
                                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{template.description}</p>
                                )}
                              </div>
                              <div
                                className="w-8 h-8 rounded-lg ml-3 flex-shrink-0 border"
                                style={{ backgroundColor: template.themeColor }}
                              />
                            </div>

                            <div className="flex items-center space-x-2 mb-4">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${layoutInfo.color}`}>
                                {layoutInfo.label}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${template.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                {template.isActive ? 'Active' : 'Inactive'}
                              </span>
                              {template.fontFamily && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-50 text-gray-500 border">
                                  {template.fontFamily}
                                </span>
                              )}
                            </div>

                            <div className="text-xs text-gray-400 mb-4">
                              {template.sections?.filter(s => s.isVisible).length || 0} sections · Created {new Date(template.createdAt).toLocaleDateString()}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center space-x-2 pt-3 border-t">
                              <button
                                onClick={() => navigate(`/admin/template-designer/${template._id}`)}
                                className="flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition"
                              >
                                <Edit3 size={14} className="mr-1" /> Edit
                              </button>
                              <button
                                onClick={() => handleToggleTemplate(template._id)}
                                className={`flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg transition ${template.isActive
                                  ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                                  : 'text-green-600 bg-green-50 hover:bg-green-100'
                                  }`}
                              >
                                {template.isActive ? <ToggleLeft size={14} className="mr-1" /> : <ToggleRight size={14} className="mr-1" />}
                                {template.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteTemplate(template._id)}
                                className="flex items-center justify-center p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
