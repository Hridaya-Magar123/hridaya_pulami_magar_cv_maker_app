import { Link } from "react-router-dom";
import landingImage from "../images/thumb-1920-1357400.png";

export default function Landing() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-blue-100 to-blue-100 px-6">
      <div className="w-full max-w-7xl bg-white rounded-2xl shadow-2xl p-20 text-center">
        <h1 className="text-6xl font-extrabold text-blue-700 mb-12">
          CV Maker App
        </h1>
        <p className="text-2xl text-gray-700 leading-relaxed mb-16 max-w-4xl mx-auto">
          Welcome to the CV Maker App! This app helps users create, edit, and
          manage professional CVs with ease. Whether you are a student, job seeker,
          or professional, this tool provides a modern interface to build CVs
          quickly and effectively. Add your details, customize layouts, and export
          polished CVs that stand out.
        </p>

        <div className="flex justify-center mb-16">
          <img
            src={landingImage}
            alt="thumb-1920-1357400"
            className="w-2/3 rounded-lg shadow-lg"
          />
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mb-8">
          Would you like to try our app?
        </h2>

        <div className="flex justify-center gap-12">
          <Link
            to="/login"
            className="px-10 py-5 bg-blue-600 text-white rounded-lg text-xl font-semibold hover:bg-blue-700 transition duration-200"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="px-10 py-5 bg-blue-600 text-white rounded-lg text-xl font-semibold hover:bg-blue-700 transition duration-200"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}