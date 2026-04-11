import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from "../components/DashboardLayout.jsx";
import { getCVs, deleteCV, createCV } from '../api';
import { Plus, Edit, Trash2, FileText, Loader2 } from 'lucide-react';
import { useDialog } from '../context/DialogContext';

export default function UserDashboard() {
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showConfirm } = useDialog();

  useEffect(() => {
    fetchCVs();
  }, []);

  const fetchCVs = async () => {
    try {
      const { data } = await getCVs();
      setCvs(data);
    } catch (error) {
      console.error("Failed to fetch CVs", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (await showConfirm("Are you sure you want to delete this CV?")) {
      try {
        await deleteCV(id);
        setCvs(cvs.filter(cv => cv._id !== id));
      } catch (error) {
        console.error("Failed to delete CV", error);
      }
    }
  };

  const handleCreateNew = () => {
    // Direct navigation to new editor, can be enhanced with a modal to pick template first
    navigate('/editor/new');
  };

  const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");

  if (loading) {
    return (
      <DashboardLayout role="user">
        <div className="flex justify-center items-center h-full">
          <Loader2 className="animate-spin text-blue-600" size={48} />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="user">
      <div className="flex flex-col h-full p-8 max-w-7xl mx-auto w-full">

        {/* Profile Section */}
        <div className="mb-10 bg-white p-6 rounded-xl border shadow-sm animate-fade-in-down">
          <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">My Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="text-sm text-gray-500 block mb-1">Username</label>
              <div className="font-semibold text-gray-800 text-lg">{storedUser.username || "User"}</div>
            </div>
            <div>
              <label className="text-sm text-gray-500 block mb-1">Email</label>
              <div className="font-semibold text-gray-800 text-lg">{storedUser.email || "user@example.com"}</div>
            </div>
            <div>
              <label className="text-sm text-gray-500 block mb-1">Account Type</label>
              <div className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold capitalize">
                {storedUser.role || "Standard User"}
              </div>
            </div>
          </div>
        </div>

        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My CVs</h1>
            <p className="text-gray-500 mt-1">Manage and create your professional CVs</p>
          </div>
          <button
            onClick={handleCreateNew}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center hover:bg-blue-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            <Plus size={20} className="mr-2" />
            Create New CV
          </button>
        </header>

        {cvs.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-blue-50 border border-blue-200 rounded-xl p-16 text-center shadow-inner">
            <div className="bg-blue-100 p-4 rounded-full mb-4">
              <FileText size={48} className="text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No CVs yet</h3>
            <p className="text-gray-600 mb-6">Create your first CV to get started with your job search.</p>
            <button
              onClick={handleCreateNew}
              className="text-blue-600 font-bold hover:underline"
            >
              Start form scratch
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {cvs.map(cv => (
              <div
                key={cv._id}
                onClick={() => navigate(`/editor/${cv._id}`)}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-transparent hover:border-blue-200 cursor-pointer group flex flex-col overflow-hidden"
              >
                {/* Preview Placeholder - Could be an image in the future */}
                <div className={`h-48 w-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                  <FileText size={64} className="text-gray-300 group-hover:scale-110 transition-transform duration-300" />
                  {/* Badge for Score */}
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold shadow text-gray-700">
                    Score: {cv.score}
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">{cv.title}</h3>
                    <p className="text-sm text-gray-500">Last updated: {new Date(cv.updatedAt).toLocaleDateString()}</p>
                  </div>

                  <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
                    <span className="text-xs font-medium px-2 py-1 bg-gray-100 rounded text-gray-600 uppercase tracking-wide">
                      {cv.templateId}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition"
                        onClick={(e) => { e.stopPropagation(); navigate(`/editor/${cv._id}`); }}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                        onClick={(e) => handleDelete(e, cv._id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}