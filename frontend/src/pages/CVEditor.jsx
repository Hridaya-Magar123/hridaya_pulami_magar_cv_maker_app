import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { useReactToPrint } from 'react-to-print';
import { Save, Download, ArrowLeft, Loader2, Cpu } from 'lucide-react';
import { createCV, getCV, updateCV, scoreCV } from '../api';
import EditorPanel from '../components/cv-editor/EditorPanel';
import LivePreview from '../components/cv-editor/LivePreview';
import { useDialog } from '../context/DialogContext';

const DEFAULT_CV = {
    title: 'My Untitled CV',
    templateId: 'modern',
    themeColor: '#2563eb',
    personalInfo: {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '+1 234 567 8900',
        address: 'New York, USA',
        jobTitle: 'Software Engineer',
        summary: 'Passionate software engineer with 5+ years of experience in building users-centric web applications.',
    },
    sections: [
        {
            id: 'social-links',
            type: 'social',
            title: 'Social Links',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'experience',
            type: 'experience',
            title: 'Work Experiences',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'education',
            type: 'education',
            title: 'Education',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'projects',
            type: 'projects',
            title: 'Projects',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'skills',
            type: 'skills',
            title: 'Skills',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'certifications',
            type: 'certifications',
            title: 'Certifications',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'languages',
            type: 'languages',
            title: 'Languages',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        },
        {
            id: 'references',
            type: 'references',
            title: 'References',
            isVisible: true,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
            items: []
        }
    ]
};

export default function CVEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [scoringCV, setScoringCV] = useState(false);
    const componentRef = useRef();
    const { showAlert, showConfirm } = useDialog();

    const { register, control, handleSubmit, reset, watch, setValue, formState: { isDirty } } = useForm({
        defaultValues: DEFAULT_CV
    });

    // Watch for changes to update preview strictly
    const currentData = watch();

    useEffect(() => {
        if (id && id !== 'new') {
            fetchCV(id);
        } else {
            setLoading(false);
        }
    }, [id]);

    const fetchCV = async (cvId) => {
        try {
            const { data } = await getCV(cvId);
            // Ensure structure matches
            reset({ ...DEFAULT_CV, ...data });
        } catch (error) {
            console.error("Failed to fetch CV", error);
            await showAlert("Could not load CV. Redirecting to dashboard.", "Error");
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const [scoreResult, setScoreResult] = useState(null);
    const [showScoreModal, setShowScoreModal] = useState(false);

    const handleAIScore = async () => {
        setScoringCV(true);
        try {
            const { data } = await scoreCV({ cvData: currentData });
            if (data && typeof data.score === 'number') {
                setValue('score', data.score, { shouldDirty: true });
                setScoreResult(data);
                setShowScoreModal(true);
            }
        } catch (error) {
            console.error("Failed to get AI score", error);
            showAlert("Failed to get AI score. Please try again.", "Error");
        } finally {
            setScoringCV(false);
        }
    };

    const ScoreModal = () => {
        if (!showScoreModal || !scoreResult) return null;
        const { score, categories, strengths, improvements, feedback } = scoreResult;
        const tier = score >= 85 ? { label: "Excellent", color: "text-green-500", bg: "bg-green-50", ring: "stroke-green-500" }
            : score >= 70 ? { label: "Good", color: "text-blue-500", bg: "bg-blue-50", ring: "stroke-blue-500" }
            : score >= 50 ? { label: "Needs Work", color: "text-yellow-500", bg: "bg-yellow-50", ring: "stroke-yellow-500" }
            : { label: "Poor", color: "text-red-500", bg: "bg-red-50", ring: "stroke-red-500" };

        const circumference = 2 * Math.PI * 54;
        const dashOffset = circumference - (score / 100) * circumference;

        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowScoreModal(false)}>
                <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                    {/* Header */}
                    <div className={`${tier.bg} px-8 pt-8 pb-6 rounded-t-2xl border-b`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">AI CV Evaluation</h2>
                                <p className={`text-sm font-semibold mt-1 ${tier.color}`}>{tier.label}</p>
                            </div>
                            {/* Score Ring */}
                            <div className="relative w-28 h-28">
                                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                                    <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                                    <circle cx="60" cy="60" r="54" fill="none" className={tier.ring} strokeWidth="8"
                                        strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
                                        style={{ transition: "stroke-dashoffset 1s ease-out" }} />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className={`text-3xl font-black ${tier.color}`}>{score}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="px-8 py-6 space-y-6">
                        {/* Category Breakdown */}
                        {categories && categories.length > 0 && (
                            <div>
                                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4">Score Breakdown</h3>
                                <div className="space-y-3">
                                    {categories.map((cat, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="font-medium text-gray-700">{cat.name}</span>
                                                <span className="font-bold text-gray-600">{cat.score}/100</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                                <div
                                                    className={`h-2.5 rounded-full transition-all duration-700 ${cat.score >= 80 ? "bg-green-500" : cat.score >= 60 ? "bg-blue-500" : cat.score >= 40 ? "bg-yellow-500" : "bg-red-500"}`}
                                                    style={{ width: `${cat.score}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Strengths & Improvements */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {strengths && strengths.length > 0 && (
                                <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                                    <h4 className="font-bold text-green-800 text-sm mb-2">✓ Strengths</h4>
                                    <ul className="space-y-1.5">
                                        {strengths.map((s, i) => (
                                            <li key={i} className="text-sm text-green-700 flex items-start">
                                                <span className="mr-2 mt-0.5 text-green-500">•</span>{s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {improvements && improvements.length > 0 && (
                                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                                    <h4 className="font-bold text-amber-800 text-sm mb-2">⚡ Improvements</h4>
                                    <ul className="space-y-1.5">
                                        {improvements.map((s, i) => (
                                            <li key={i} className="text-sm text-amber-700 flex items-start">
                                                <span className="mr-2 mt-0.5 text-amber-500">•</span>{s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Feedback */}
                        {feedback && (
                            <div className="bg-gray-50 border rounded-xl p-4">
                                <h4 className="font-bold text-gray-700 text-sm mb-2">💬 Summary</h4>
                                <p className="text-sm text-gray-600 leading-relaxed">{feedback}</p>
                            </div>
                        )}

                        {/* Close Button */}
                        <button
                            onClick={() => setShowScoreModal(false)}
                            className="w-full py-3 bg-gray-800 text-white rounded-xl font-semibold hover:bg-gray-900 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const onSubmit = async (data) => {
        setSaving(true);
        try {
            const payload = { ...data };

            let savedCV;
            if (id && id !== 'new') {
                const res = await updateCV(id, payload);
                savedCV = res.data;
            } else {
                const res = await createCV(payload);
                savedCV = res.data;
                navigate(`/editor/${savedCV._id}`, { replace: true });
            }
            // Update form with saved data to reset isDirty state
            reset(savedCV);
            showAlert('CV Saved Successfully!', 'Success');
        } catch (error) {
            console.error("Failed to save", error);
            showAlert("Failed to save CV.", "Error");
        } finally {
            setSaving(false);
        }
    };

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: currentData.title || 'My CV',
    });

    const handleDownloadClick = () => {
        // If it's a new CV, it hasn't been saved to DB yet
        if (!id || id === 'new') {
            showAlert("Please save your CV to the backend before downloading.", "Notice");
            return;
        }
        
        // If there are unsaved changes
        if (isDirty) {
            showAlert("You have unsaved changes. Please save your CV to the backend before downloading.", "Notice");
            return;
        }

        handlePrint();
    };

    if (loading) {
        return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;
    }

    const currentScore = currentData.score || 0;

    const handleClear = async () => {
        if (await showConfirm("Are you sure you want to clear the entire form? This action cannot be undone.", "Clear Form")) {
            reset(DEFAULT_CV);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
            <ScoreModal />
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <div className="flex items-center space-x-4">
                    <button onClick={() => navigate('/dashboard')} className="text-gray-600 hover:text-gray-900">
                        <ArrowLeft size={24} />
                    </button>
                    <input
                        {...register("title")}
                        className="text-xl font-bold bg-transparent border-none focus:ring-0 placeholder-gray-400"
                        placeholder="CV Title"
                    />
                </div>

                <div className="flex items-center space-x-4">
                    <div className="flex items-center mr-4">
                        <span className="text-sm font-semibold text-gray-500 mr-2">CV Score:</span>
                        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className={`h-full ${currentScore > 70 ? 'bg-green-500' : currentScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${currentScore}%` }}
                            ></div>
                        </div>
                        <span className="ml-2 text-sm font-bold text-gray-700">{currentScore}/100</span>
                    </div>

                    <button
                        onClick={handleAIScore}
                        disabled={scoringCV}
                        className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition"
                    >
                        {scoringCV ? <Loader2 className="animate-spin mr-2" size={18} /> : <Cpu className="mr-2" size={18} />}
                        AI Score
                    </button>

                    <button
                        onClick={handleSubmit(onSubmit)}
                        disabled={saving}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                    >
                        {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                        Save
                    </button>
                    <button
                        onClick={handleDownloadClick}
                        className="flex items-center px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition"
                    >
                        <Download className="mr-2" size={18} />
                        Download PDF
                    </button>
                </div>
            </header >

            {/* Main Editor */}
            < div className="flex-grow flex overflow-hidden" >
                {/* Left Panel - Editor */}
                < div className="w-1/2 min-w-[500px] bg-white h-full relative z-0" >
                    <EditorPanel
                        control={control}
                        register={register}
                        setValue={setValue}
                        watch={watch}
                        reset={reset}
                        defaultValues={DEFAULT_CV}
                    />
                </div >

                {/* Right Panel - Live Preview */}
                < div className="w-1/2 bg-gray-200 h-full overflow-auto p-8 flex justify-center items-start" >
                    <LivePreview ref={componentRef} data={currentData} />
                </div >
            </div >
        </div >
    );
}
