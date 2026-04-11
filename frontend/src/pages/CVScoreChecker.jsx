import React, { useState } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, FileText, Loader2, ArrowRight, TrendingUp, Zap } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useDialog } from '../context/DialogContext';
import { scorePDF } from '../api';

export default function CVScoreChecker() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const { showAlert } = useDialog();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        showAlert('Please select a valid PDF file.', 'Invalid File');
        setFile(null);
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB Limit
        showAlert('Please select a PDF file smaller than 5MB.', 'File Too Large');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setResult(null); // Clear previous results
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      showAlert('Please upload a PDF CV first.', 'No File Selected');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('cvPdf', file);

    try {
      const response = await scorePDF(formData);
      setResult(response.data);
    } catch (error) {
      console.error('AI Score Error:', error);
      const errorMsg = error.response?.data?.error || 'Failed to score CV. Please try again.';
      showAlert(errorMsg, 'Scoring Failed');
    } finally {
      setLoading(false);
    }
  };

  const getScoreTier = (score) => {
    if (score >= 85) return { label: "Excellent", color: "text-green-500", bg: "bg-green-500", ringColor: "stroke-green-500", badgeBg: "bg-green-100 text-green-700" };
    if (score >= 70) return { label: "Good", color: "text-blue-500", bg: "bg-blue-500", ringColor: "stroke-blue-500", badgeBg: "bg-blue-100 text-blue-700" };
    if (score >= 50) return { label: "Needs Work", color: "text-yellow-500", bg: "bg-yellow-500", ringColor: "stroke-yellow-500", badgeBg: "bg-yellow-100 text-yellow-700" };
    return { label: "Poor", color: "text-red-500", bg: "bg-red-500", ringColor: "stroke-red-500", badgeBg: "bg-red-100 text-red-700" };
  };

  const getCategoryBarColor = (score) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-blue-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <DashboardLayout role="user">
       <div className="flex flex-col h-full p-8 max-w-5xl mx-auto w-full animate-fade-in-down">
        <header className="mb-8 border-b pb-6">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">AI CV Score Checker</h1>
          <p className="text-gray-500 mt-2 text-lg">Upload your CV (PDF) to get an instant AI evaluation with detailed feedback across 6 key categories.</p>
        </header>

        <div className={`grid grid-cols-1 ${result ? 'lg:grid-cols-5' : 'md:grid-cols-2'} gap-8`}>
          {/* Left Column: Upload */}
          <div className={`${result ? 'lg:col-span-2' : ''} bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center`}>
            <h2 className="text-xl font-semibold mb-4 text-gray-700 w-full text-left">Upload Your CV</h2>
            <form onSubmit={handleSubmit} className="w-full flex flex-col items-center space-y-6">
              <label 
                className="w-full shrink-0 flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-2xl cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition bg-blue-50/30 border-blue-200"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {file ? (
                    <FileText className="w-12 h-12 text-blue-500 mb-3" />
                  ) : (
                    <UploadCloud className="w-12 h-12 text-gray-400 mb-3" />
                  )}
                  <p className="mb-2 text-sm text-gray-700 font-medium">
                    {file ? file.name : <><span className="font-bold text-blue-600">Click to upload</span> </>}
                  </p>
                  <p className="text-xs text-gray-500">PDF ONLY (MAX. 5MB)</p>
                </div>
                <input id="dropzone-file" type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
              </label>

              <button
                type="submit"
                disabled={!file || loading}
                className="w-full py-3 px-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={20} />
                    Analyzing CV...
                  </>
                ) : (
                  'Generate AI Score'
                )}
              </button>
            </form>

            {result && (
              <button
                onClick={() => { setFile(null); setResult(null); }}
                className="mt-4 text-sm text-gray-500 hover:text-blue-600 font-medium transition"
              >
                Upload a different CV
              </button>
            )}
          </div>

          {/* Right Column: Results */}
          <div className={`${result ? 'lg:col-span-3' : ''} bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col`}>
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Evaluation Results</h2>
            {result ? (
              <div className="flex-grow flex flex-col space-y-6 animate-fade-in">
                {/* Score Header */}
                {(() => {
                  const tier = getScoreTier(result.score);
                  const circumference = 2 * Math.PI * 54;
                  const dashOffset = circumference - (result.score / 100) * circumference;

                  return (
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-2xl border relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-blue-100 rounded-full blur-3xl opacity-40 -mr-12 -mt-12"></div>
                      <div className="flex items-center space-x-6 relative">
                        {/* Score Ring */}
                        <div className="relative w-28 h-28 flex-shrink-0">
                          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                            <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                            <circle cx="60" cy="60" r="54" fill="none" className={tier.ringColor} strokeWidth="8"
                              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
                              style={{ transition: "stroke-dashoffset 1.2s ease-out" }} />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className={`text-3xl font-black ${tier.color}`}>{result.score}</span>
                          </div>
                        </div>
                        {/* Score Text */}
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${tier.badgeBg}`}>
                              {tier.label}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            Your CV scored <strong className={tier.color}>{result.score}/100</strong> across 6 evaluation categories.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Category Breakdown */}
                {result.categories && result.categories.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center">
                      <TrendingUp size={16} className="mr-2 text-gray-400" />
                      Category Scores
                    </h3>
                    <div className="space-y-3">
                      {result.categories.map((cat, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-gray-700">{cat.name}</span>
                            <span className="font-bold text-gray-600">{cat.score}/100</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                            <div
                              className={`h-2.5 rounded-full transition-all duration-700 ${getCategoryBarColor(cat.score)}`}
                              style={{ width: `${cat.score}%`, transitionDelay: `${i * 100}ms` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Strengths & Improvements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.strengths && result.strengths.length > 0 && (
                    <div className="bg-green-50 border border-green-100 p-5 rounded-2xl">
                      <div className="flex items-center space-x-2 mb-3">
                        <CheckCircle className="text-green-600" size={18} />
                        <h3 className="font-bold text-green-900 text-sm">Strengths</h3>
                      </div>
                      <ul className="space-y-2">
                        {result.strengths.map((s, i) => (
                          <li key={i} className="text-sm text-green-700 flex items-start">
                            <span className="mr-2 mt-0.5 text-green-500 font-bold">✓</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {result.improvements && result.improvements.length > 0 && (
                    <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl">
                      <div className="flex items-center space-x-2 mb-3">
                        <Zap className="text-amber-600" size={18} />
                        <h3 className="font-bold text-amber-900 text-sm">To Improve</h3>
                      </div>
                      <ul className="space-y-2">
                        {result.improvements.map((s, i) => (
                          <li key={i} className="text-sm text-amber-700 flex items-start">
                            <span className="mr-2 mt-0.5 text-amber-500 font-bold">→</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Feedback Summary */}
                {result.feedback && (
                  <div className="bg-blue-50 border border-blue-100 p-5 rounded-2xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <CheckCircle className="text-blue-600" size={18} />
                      <h3 className="font-bold text-blue-900 text-sm">AI Summary</h3>
                    </div>
                    <p className="text-blue-800 leading-relaxed text-[15px]">
                      {result.feedback}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center text-gray-400 p-8 text-center bg-gray-50 rounded-2xl border border-dashed">
                <AlertCircle size={48} className="mb-4 opacity-50" />
                <p className="font-medium">Upload a CV and generate your score to see its evaluation here.</p>
                <p className="text-sm mt-2 text-gray-400">You'll get scores across 6 categories with actionable feedback.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
