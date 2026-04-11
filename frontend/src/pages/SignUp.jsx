import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        username,
        email,
        password,
        role: isAdmin ? "admin" : "user"
      };

      if (isAdmin) {
        payload.adminKey = adminKey;
      }

      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${baseUrl}/users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setMessage(data.message || data.error);

      if (res.ok) {
        // navigate("/dashboard");
        navigate("/login");
      } else {
        setMessage(data.error || "Signup failed");
      }
    } catch (err) {
      console.error("Signup error:", err);
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-blue-100 to-blue-200">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-12">
        <h2 className="text-4xl font-extrabold text-center text-blue-700 mb-10">
          Sign Up
        </h2>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              Username
            </label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-5 py-4 text-lg border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 text-lg border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 text-lg border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div className="flex items-center">
            <input
              id="admin-signup"
              type="checkbox"
              checked={isAdmin}
              onChange={(e) => setIsAdmin(e.target.checked)}
              className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="admin-signup" className="ml-2 block text-lg text-gray-700 font-medium">
              Sign up as Admin
            </label>
          </div>

          {isAdmin && (
            <div className="animate-fade-in-down">
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                Admin Secret Key
              </label>
              <input
                type="password"
                placeholder="Enter admin secret key"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                className="w-full px-5 py-4 text-lg border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400 bg-red-50"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 text-lg rounded-lg font-semibold hover:bg-blue-700 transition duration-200"
          >
            Sign Up
          </button>
        </form>
        {message && (
          <p className="text-center mt-6 text-lg font-medium text-gray-700">
            {message}
          </p>
        )}
        <p className="text-lg text-center mt-8">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}