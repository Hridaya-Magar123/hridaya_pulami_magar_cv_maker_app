import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { useReactToPrint } from 'react-to-print';
import { Save, Download, ArrowLeft, Loader2 } from 'lucide-react';
import { createCV, getCV, updateCV } from '../api';
import EditorPanel from '../components/cv-editor/EditorPanel';
import LivePreview from '../components/cv-editor/LivePreview';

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
            id: 'education',
            type: 'education',
            title: 'Education',
            isVisible: true,
            items: [
                { id: '1', title: 'University of Tech', subtitle: 'BSc Computer Science', date: '2016 - 2020', description: 'Graduated with Honors.' }
            ]
        },
        {
            id: 'experience',
            type: 'experience',
            title: 'Experience',
            isVisible: true,
            items: [
                { id: '2', title: 'Tech Corp', subtitle: 'Senior Developer', date: '2020 - Present', description: 'Leading the frontend team.' }
            ]
        },
        {
            id: 'skills',
            type: 'skills',
            title: 'Skills',
            isVisible: true,
            items: [
                { id: '3', title: 'React' },
                { id: '4', title: 'Node.js' },
                { id: '5', title: 'Tailwind CSS' }
            ]
        }
    ]
};

export default function CVEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const componentRef = useRef();

    const { register, control, handleSubmit, reset, watch, setValue } = useForm({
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
            alert("Could not load CV. Redirecting to dashboard.");
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const calculateScore = (data) => {
        let score = 0;
        if (data.personalInfo.fullName) score += 10;
        if (data.personalInfo.email) score += 10;
        if (data.personalInfo.summary?.length > 50) score += 10;
        if (data.sections.length >= 3) score += 20;
        data.sections.forEach(s => {
            if (s.items.length > 0) score += 10;
        });
        return Math.min(score, 100);
    };

    const onSubmit = async (data) => {
        setSaving(true);
        try {
            const score = calculateScore(data);
            const payload = { ...data, score };

            let savedCV;
            if (id && id !== 'new') {
                const res = await updateCV(id, payload);
                savedCV = res.data;
            } else {
                const res = await createCV(payload);
                savedCV = res.data;
                navigate(`/editor/${savedCV._id}`, { replace: true });
            }
            // Update form with saved data (useful for backend fields like _id if needed)
            reset(payload);
            alert('CV Saved Successfully!');
        } catch (error) {
            console.error("Failed to save", error);
            alert("Failed to save CV.");
        } finally {
            setSaving(false);
        }
    };

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: currentData.title || 'My CV',
    });

    if (loading) {
        return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;
    }

    // Calculate live score
    const liveScore = calculateScore(currentData);

    return (
        <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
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
                                className={`h-full ${liveScore > 70 ? 'bg-green-500' : liveScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${liveScore}%` }}
                            ></div>
                        </div>
                        <span className="ml-2 text-sm font-bold text-gray-700">{liveScore}/100</span>
                    </div>

                    <button
                        onClick={handleSubmit(onSubmit)}
                        disabled={saving}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                    >
                        {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                        Save
                    </button>
                    <button
                        onClick={() => handlePrint()}
                        className="flex items-center px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition"
                    >
                        <Download className="mr-2" size={18} />
                        Download PDF
                    </button>
                </div>
            </header>

            {/* Main Editor */}
            <div className="flex-grow flex overflow-hidden">
                {/* Left Panel - Editor */}
                <div className="w-1/2 min-w-[500px] bg-white h-full relative z-0">
                    <EditorPanel
                        control={control}
                        register={register}
                        setValue={setValue}
                        watch={watch}
                    />
                </div>

                {/* Right Panel - Live Preview */}
                <div className="w-1/2 bg-gray-200 h-full overflow-auto p-8 flex justify-center items-start">
                    <LivePreview ref={componentRef} data={currentData} />
                </div>
            </div>
        </div>
    );
}
