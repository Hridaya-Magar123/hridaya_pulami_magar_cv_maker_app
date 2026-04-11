import React, { useState } from 'react';
import { Sparkles, X, Check, Loader2, Wand2 } from 'lucide-react';

const AiSuggestionButton = ({ onApply, apiCall, label = "AI Suggest", variant = "icon", className = "" }) => {
    const [loading, setLoading] = useState(false);
    const [suggestion, setSuggestion] = useState(null);
    const [error, setError] = useState(null);
    const [showPanel, setShowPanel] = useState(false);

    const handleClick = async () => {
        setLoading(true);
        setError(null);
        setSuggestion(null);
        setShowPanel(true);

        try {
            const { data } = await apiCall();
            if (data.suggestion) {
                setSuggestion(data.suggestion);
            } else if (data.suggestions) {
                setSuggestion(data.suggestions);
            }
        } catch (err) {
            setError(err.response?.data?.error || "Failed to get AI suggestion. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleApply = () => {
        if (suggestion) {
            onApply(suggestion);
        }
        handleClose();
    };

    const handleClose = () => {
        setShowPanel(false);
        setSuggestion(null);
        setError(null);
    };

    return (
        <>
            {/* Trigger Button */}
            {variant === "icon" ? (
                <button
                    type="button"
                    onClick={handleClick}
                    disabled={loading}
                    className={`group relative inline-flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200
                        bg-gradient-to-br from-violet-500/10 to-indigo-500/10
                        hover:from-violet-500/20 hover:to-indigo-500/20
                        hover:shadow-md hover:shadow-violet-200/50
                        active:scale-95 disabled:opacity-50 disabled:cursor-wait ${className}`}
                    title={label}
                >
                    {loading ? (
                        <Loader2 className="w-4 h-4 text-violet-500 animate-spin" />
                    ) : (
                        <Sparkles className="w-4 h-4 text-violet-500 group-hover:text-violet-600 transition-colors" />
                    )}
                </button>
            ) : (
                <button
                    type="button"
                    onClick={handleClick}
                    disabled={loading}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200
                        bg-gradient-to-r from-violet-500 to-indigo-500
                        text-white shadow-md shadow-violet-200/50
                        hover:from-violet-600 hover:to-indigo-600
                        hover:shadow-lg hover:shadow-violet-300/50
                        active:scale-[0.97] disabled:opacity-50 disabled:cursor-wait ${className}`}
                >
                    {loading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                        <Wand2 className="w-3.5 h-3.5" />
                    )}
                    {label}
                </button>
            )}

            {/* Suggestion Panel Overlay */}
            {showPanel && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm"
                    onClick={handleClose}
                >
                    <div
                        className="relative w-[520px] max-h-[70vh] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in"
                        onClick={e => e.stopPropagation()}
                        style={{ animation: 'slideUp 0.3s ease-out' }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                                    <Sparkles className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white">AI Suggestion</h4>
                                    <p className="text-[10px] text-violet-200">Powered by Hugging Face AI</p>
                                </div>
                            </div>
                            <button
                                onClick={handleClose}
                                className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-5 max-h-[50vh] overflow-y-auto">
                            {loading && (
                                <div className="flex flex-col items-center justify-center py-10 gap-3">
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
                                            <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
                                        </div>
                                        <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-violet-400/20 to-indigo-400/20 animate-pulse" />
                                    </div>
                                    <p className="text-sm text-gray-500 font-medium">Generating suggestion...</p>
                                    <p className="text-xs text-gray-400">This may take a few seconds</p>
                                </div>
                            )}

                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                                    <p className="text-sm text-red-600 font-medium">{error}</p>
                                    <button
                                        type="button"
                                        onClick={handleClick}
                                        className="mt-2 text-xs text-red-500 underline hover:text-red-700"
                                    >
                                        Try again
                                    </button>
                                </div>
                            )}

                            {suggestion && !loading && (
                                <div>
                                    {Array.isArray(suggestion) ? (
                                        /* Skills suggestion — render as tags */
                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Suggested Skills</p>
                                            <div className="flex flex-wrap gap-2">
                                                {suggestion.map((skill, i) => (
                                                    <span
                                                        key={i}
                                                        className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold
                                                            bg-gradient-to-r from-violet-50 to-indigo-50
                                                            text-violet-700 border border-violet-100
                                                            hover:from-violet-100 hover:to-indigo-100 transition-colors"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        /* Text suggestion */
                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Suggestion</p>
                                            <div className="bg-gradient-to-br from-gray-50 to-violet-50/30 rounded-xl p-4 border border-gray-100">
                                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{suggestion}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer Actions */}
                        {suggestion && !loading && (
                            <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t bg-gray-50/50">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="px-4 py-2 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-100 transition"
                                >
                                    Dismiss
                                </button>
                                <button
                                    type="button"
                                    onClick={handleApply}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white
                                        bg-gradient-to-r from-violet-500 to-indigo-500
                                        hover:from-violet-600 hover:to-indigo-600
                                        shadow-md shadow-violet-200/50 transition-all"
                                >
                                    <Check className="w-3.5 h-3.5" />
                                    Apply Suggestion
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Inline animation styles */}
            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.97); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </>
    );
};

export default AiSuggestionButton;
