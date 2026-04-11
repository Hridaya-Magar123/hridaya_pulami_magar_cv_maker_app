import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { ArrowLeft, Save, Download, Loader2, Eye, Palette, Type, Layout, Layers, ToggleLeft, ToggleRight, GripVertical } from 'lucide-react';
import { createTemplate, getTemplate, updateTemplate } from '../api';
import ModernTemplate from '../components/templates/ModernTemplate';
import ClassicTemplate from '../components/templates/ClassicTemplate';
import VibrantTemplate from '../components/templates/VibrantTemplate';
import MinimalTemplate from '../components/templates/MinimalTemplate';
import ExecutiveTemplate from '../components/templates/ExecutiveTemplate';

const AVAILABLE_SECTIONS = [
    { id: 'social-links', type: 'social', title: 'Social Links' },
    { id: 'experience', type: 'experience', title: 'Work Experience' },
    { id: 'education', type: 'education', title: 'Education' },
    { id: 'projects', type: 'projects', title: 'Projects' },
    { id: 'skills', type: 'skills', title: 'Skills' },
    { id: 'certifications', type: 'certifications', title: 'Certifications' },
    { id: 'languages', type: 'languages', title: 'Languages' },
    { id: 'references', type: 'references', title: 'References' },
];

const LAYOUT_OPTIONS = [
    { value: 'modern', label: 'Modern', desc: 'Sidebar layout with bold accents' },
    { value: 'classic', label: 'Classic', desc: 'Traditional top-down layout' },
    { value: 'vibrant', label: 'Vibrant', desc: 'Colorful and creative design' },
    { value: 'minimal', label: 'Minimal', desc: 'Clean and understated style' },
    { value: 'executive', label: 'Executive', desc: 'Professional and formal look' },
];

const FONT_OPTIONS = [
    'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
    'Raleway', 'Merriweather', 'Playfair Display', 'Source Sans Pro',
];

const PRESET_COLORS = [
    '#2563eb', '#0891b2', '#059669', '#7c3aed', '#dc2626',
    '#ea580c', '#ca8a04', '#475569', '#0f172a', '#831843',
];

const SAMPLE_DATA = {
    personalInfo: {
        fullName: 'Jane Anderson',
        email: 'jane.anderson@email.com',
        phone: '+1 555 987 6543',
        address: 'San Francisco, CA',
        jobTitle: 'Senior Product Designer',
        summary: 'Award-winning product designer with 8+ years of experience crafting user-centered digital experiences for leading tech companies. Passionate about design systems and accessibility.',
    },
    sections: [
        {
            id: 'social-links', type: 'social', title: 'Social Links', isVisible: true,
            items: [
                { id: '1', title: 'LinkedIn', url: 'https://linkedin.com/in/janeanderson' },
                { id: '2', title: 'Portfolio', url: 'https://janeanderson.design' },
            ]
        },
        {
            id: 'experience', type: 'experience', title: 'Work Experience', isVisible: true,
            items: [
                { id: '1', title: 'Senior Product Designer', subtitle: 'TechCorp Inc.', startDate: '2021', endDate: '', currentlyEmployed: true, location: 'San Francisco, CA', description: 'Led the redesign of the core product dashboard, improving user engagement by 40%. Managed a team of 4 designers.' },
                { id: '2', title: 'UX Designer', subtitle: 'DesignHub Agency', startDate: '2018', endDate: '2021', location: 'New York, NY', description: 'Designed user interfaces for Fortune 500 clients. Created and maintained design systems.' },
            ]
        },
        {
            id: 'education', type: 'education', title: 'Education', isVisible: true,
            items: [
                { id: '1', title: 'Stanford University', subtitle: 'M.S. Human-Computer Interaction', startDate: '2016', endDate: '2018', location: 'Stanford, CA' },
                { id: '2', title: 'UC Berkeley', subtitle: 'B.A. Visual Communication Design', startDate: '2012', endDate: '2016', location: 'Berkeley, CA' },
            ]
        },
        {
            id: 'projects', type: 'projects', title: 'Projects', isVisible: true,
            items: [
                { id: '1', title: 'Design System Framework', description: 'Open-source design system with 50+ components used by 200+ developers.', url: 'https://github.com/janeanderson/ds-framework' },
            ]
        },
        {
            id: 'skills', type: 'skills', title: 'Skills', isVisible: true,
            items: [
                { id: '1', title: 'Figma' }, { id: '2', title: 'React' },
                { id: '3', title: 'Design Systems' }, { id: '4', title: 'User Research' },
                { id: '5', title: 'Prototyping' }, { id: '6', title: 'Accessibility' },
            ]
        },
        {
            id: 'certifications', type: 'certifications', title: 'Certifications', isVisible: true,
            items: [
                { id: '1', title: 'Google UX Design Certificate', subtitle: 'Google', date: '2023' },
            ]
        },
        {
            id: 'languages', type: 'languages', title: 'Languages', isVisible: true,
            items: [
                { id: '1', title: 'English' }, { id: '2', title: 'Spanish' },
            ]
        },
        {
            id: 'references', type: 'references', title: 'References', isVisible: true,
            items: []
        },
    ],
};

export default function AdminTemplateDesigner() {
    const { id } = useParams();
    const navigate = useNavigate();
    const previewRef = useRef();
    const [loading, setLoading] = useState(!!id);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        layout: 'modern',
        themeColor: '#2563eb',
        fontFamily: 'Inter',
        isActive: true,
        sections: AVAILABLE_SECTIONS.map((s, i) => ({
            ...s,
            isVisible: true,
            order: i,
            spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 },
        })),
    });

    useEffect(() => {
        if (id) {
            fetchTemplate();
        }
    }, [id]);

    const fetchTemplate = async () => {
        try {
            const { data } = await getTemplate(id);
            setFormData({
                name: data.name || '',
                description: data.description || '',
                layout: data.layout || 'modern',
                themeColor: data.themeColor || '#2563eb',
                fontFamily: data.fontFamily || 'Inter',
                isActive: data.isActive !== undefined ? data.isActive : true,
                sections: data.sections && data.sections.length > 0
                    ? data.sections
                    : AVAILABLE_SECTIONS.map((s, i) => ({ ...s, isVisible: true, order: i, spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 } })),
            });
        } catch (err) {
            console.error("Failed to load template", err);
            alert("Could not load template.");
            navigate('/admindashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const toggleSectionVisibility = (sectionId) => {
        setFormData(prev => ({
            ...prev,
            sections: prev.sections.map(s =>
                s.id === sectionId ? { ...s, isVisible: !s.isVisible } : s
            ),
        }));
    };

    const handleSectionSpacingChange = (sectionId, field, value) => {
        setFormData(prev => ({
            ...prev,
            sections: prev.sections.map(s =>
                s.id === sectionId
                    ? { ...s, spacing: { ...(s.spacing || {}), [field]: parseInt(value) || 0 } }
                    : s
            ),
        }));
    };

    const moveSectionUp = (index) => {
        if (index === 0) return;
        setFormData(prev => {
            const sections = [...prev.sections];
            [sections[index - 1], sections[index]] = [sections[index], sections[index - 1]];
            return { ...prev, sections: sections.map((s, i) => ({ ...s, order: i })) };
        });
    };

    const moveSectionDown = (index) => {
        setFormData(prev => {
            if (index >= prev.sections.length - 1) return prev;
            const sections = [...prev.sections];
            [sections[index], sections[index + 1]] = [sections[index + 1], sections[index]];
            return { ...prev, sections: sections.map((s, i) => ({ ...s, order: i })) };
        });
    };

    const handleSave = async () => {
        if (!formData.name.trim()) {
            alert("Please enter a template name.");
            return;
        }
        setSaving(true);
        try {
            if (id) {
                await updateTemplate(id, formData);
            } else {
                const { data } = await createTemplate(formData);
                navigate(`/admin/template-designer/${data._id}`, { replace: true });
            }
            alert("Template saved successfully!");
        } catch (err) {
            console.error("Save failed", err);
            alert("Failed to save template.");
        } finally {
            setSaving(false);
        }
    };

    // Build preview data from sample + current config
    const previewData = {
        templateId: formData.layout,
        themeColor: formData.themeColor,
        personalInfo: SAMPLE_DATA.personalInfo,
        sections: formData.sections
            .filter(s => s.isVisible)
            .sort((a, b) => a.order - b.order)
            .map(s => {
                const sampleSection = SAMPLE_DATA.sections.find(ss => ss.id === s.id);
                return sampleSection
                    ? { ...sampleSection, isVisible: s.isVisible, spacing: s.spacing, order: s.order }
                    : { ...s, items: [] };
            }),
    };

    const renderTemplate = () => {
        const props = { data: previewData, themeColor: formData.themeColor };
        switch (formData.layout) {
            case 'modern': return <ModernTemplate {...props} />;
            case 'classic': return <ClassicTemplate {...props} />;
            case 'vibrant': return <VibrantTemplate {...props} />;
            case 'minimal': return <MinimalTemplate {...props} />;
            case 'executive': return <ExecutiveTemplate {...props} />;
            default: return <ModernTemplate {...props} />;
        }
    };

    const handlePrint = useReactToPrint({
        contentRef: previewRef,
        documentTitle: formData.name || 'CV Template Preview',
    });

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 flex justify-between items-center z-10 shadow-sm">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate('/admindashboard')}
                        className="text-gray-500 hover:text-gray-800 p-2 rounded-lg hover:bg-gray-100 transition"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800">
                            {id ? 'Edit Template' : 'Create New Template'}
                        </h1>
                        <p className="text-sm text-gray-400">Design a reusable CV template for your users</p>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => handlePrint()}
                        className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium text-sm"
                    >
                        <Download className="mr-2" size={16} />
                        Export PDF
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-medium text-sm shadow-sm"
                    >
                        {saving ? <Loader2 className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />}
                        {saving ? 'Saving...' : 'Save Template'}
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-grow flex overflow-hidden">
                {/* Left Panel — Form */}
                <div className="w-[420px] min-w-[380px] bg-white h-full overflow-y-auto border-r custom-scrollbar">
                    <div className="p-6 space-y-7">

                        {/* Template Info */}
                        <section>
                            <div className="flex items-center mb-4">
                                <Type size={18} className="text-blue-600 mr-2" />
                                <h3 className="text-lg font-bold text-gray-800">Template Info</h3>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Template Name *</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="e.g. Corporate Blue"
                                        className="w-full border border-gray-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => handleChange('description', e.target.value)}
                                        placeholder="Brief description of the template style…"
                                        className="w-full border border-gray-200 p-3 rounded-lg h-20 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                                    <span className="text-sm font-medium text-gray-700">Active Status</span>
                                    <button
                                        onClick={() => handleChange('isActive', !formData.isActive)}
                                        className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-semibold transition ${formData.isActive
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-gray-200 text-gray-500'
                                            }`}
                                    >
                                        {formData.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                                        <span>{formData.isActive ? 'Active' : 'Inactive'}</span>
                                    </button>
                                </div>
                            </div>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Layout Selection */}
                        <section>
                            <div className="flex items-center mb-4">
                                <Layout size={18} className="text-blue-600 mr-2" />
                                <h3 className="text-lg font-bold text-gray-800">Layout Style</h3>
                            </div>
                            <div className="space-y-2">
                                {LAYOUT_OPTIONS.map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleChange('layout', opt.value)}
                                        className={`w-full text-left p-3 rounded-lg border-2 transition ${formData.layout === opt.value
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="font-semibold text-gray-800 text-sm">{opt.label}</div>
                                        <div className="text-xs text-gray-500">{opt.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Theme Color */}
                        <section>
                            <div className="flex items-center mb-4">
                                <Palette size={18} className="text-blue-600 mr-2" />
                                <h3 className="text-lg font-bold text-gray-800">Theme Color</h3>
                            </div>
                            <div className="grid grid-cols-5 gap-2 mb-3">
                                {PRESET_COLORS.map(color => (
                                    <button
                                        key={color}
                                        onClick={() => handleChange('themeColor', color)}
                                        className={`w-full aspect-square rounded-lg border-2 transition hover:scale-105 ${formData.themeColor === color ? 'border-gray-800 ring-2 ring-offset-2 ring-gray-400' : 'border-transparent'
                                            }`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                            <div className="flex items-center space-x-3">
                                <input
                                    type="color"
                                    value={formData.themeColor}
                                    onChange={(e) => handleChange('themeColor', e.target.value)}
                                    className="w-10 h-10 border rounded-lg cursor-pointer p-0.5"
                                />
                                <input
                                    type="text"
                                    value={formData.themeColor}
                                    onChange={(e) => handleChange('themeColor', e.target.value)}
                                    className="flex-1 border border-gray-200 p-2 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                />
                            </div>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Font */}
                        <section>
                            <div className="flex items-center mb-4">
                                <Type size={18} className="text-blue-600 mr-2" />
                                <h3 className="text-lg font-bold text-gray-800">Font Family</h3>
                            </div>
                            <select
                                value={formData.fontFamily}
                                onChange={(e) => handleChange('fontFamily', e.target.value)}
                                className="w-full border border-gray-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            >
                                {FONT_OPTIONS.map(f => (
                                    <option key={f} value={f}>{f}</option>
                                ))}
                            </select>
                        </section>

                        <hr className="border-gray-100" />

                        {/* Sections Config */}
                        <section>
                            <div className="flex items-center mb-4">
                                <Layers size={18} className="text-blue-600 mr-2" />
                                <h3 className="text-lg font-bold text-gray-800">Default Sections</h3>
                            </div>
                            <p className="text-xs text-gray-400 mb-3">Toggle visibility and reorder sections that users will see by default when using this template.</p>
                            <div className="space-y-2">
                                {formData.sections.map((section, index) => (
                                    <div key={section.id}>
                                        <div
                                            className={`flex items-center justify-between p-3 rounded-lg border transition ${section.isVisible
                                                ? 'bg-white border-gray-200'
                                                : 'bg-gray-50 border-gray-100 opacity-60'
                                                }`}
                                        >
                                            <div className="flex items-center space-x-3">
                                                <div className="flex flex-col">
                                                    <button
                                                        onClick={() => moveSectionUp(index)}
                                                        disabled={index === 0}
                                                        className="text-gray-400 hover:text-gray-600 disabled:opacity-20 transition"
                                                    >
                                                        <svg width="12" height="8" viewBox="0 0 12 8"><path d="M6 0L12 8H0z" fill="currentColor" /></svg>
                                                    </button>
                                                    <button
                                                        onClick={() => moveSectionDown(index)}
                                                        disabled={index === formData.sections.length - 1}
                                                        className="text-gray-400 hover:text-gray-600 disabled:opacity-20 transition"
                                                    >
                                                        <svg width="12" height="8" viewBox="0 0 12 8"><path d="M6 8L0 0h12z" fill="currentColor" /></svg>
                                                    </button>
                                                </div>
                                                <span className="text-sm font-medium text-gray-700">{section.title}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => setFormData(prev => ({
                                                        ...prev,
                                                        sections: prev.sections.map(s =>
                                                            s.id === section.id ? { ...s, _showSpacing: !s._showSpacing } : s
                                                        )
                                                    }))}
                                                    className={`text-xs px-2.5 py-1 rounded-full font-semibold transition ${section._showSpacing
                                                        ? 'bg-blue-100 text-blue-600'
                                                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    ⚙ Spacing
                                                </button>
                                                <button
                                                    onClick={() => toggleSectionVisibility(section.id)}
                                                    className={`text-xs px-3 py-1 rounded-full font-semibold transition ${section.isVisible
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-gray-200 text-gray-500'
                                                        }`}
                                                >
                                                    {section.isVisible ? 'Visible' : 'Hidden'}
                                                </button>
                                            </div>
                                        </div>
                                        {/* Spacing controls */}
                                        {section._showSpacing && (
                                            <div className="mt-1 ml-8 mr-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                                <div className="grid grid-cols-2 gap-3">
                                                    {[
                                                        { label: 'Top', field: 'marginTop' },
                                                        { label: 'Bottom', field: 'marginBottom' },
                                                        { label: 'Left', field: 'paddingLeft' },
                                                        { label: 'Right', field: 'paddingRight' },
                                                    ].map(({ label, field }) => (
                                                        <div key={field} className="flex items-center space-x-2">
                                                            <span className="text-xs text-gray-500 w-10">{label}</span>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                max="60"
                                                                value={section.spacing?.[field] || 0}
                                                                onChange={(e) => handleSectionSpacingChange(section.id, field, e.target.value)}
                                                                className="w-16 border border-gray-200 p-1.5 rounded text-sm text-center focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none"
                                                            />
                                                            <span className="text-xs text-gray-400">px</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>

                {/* Right Panel — Live Preview */}
                <div className="flex-1 bg-gray-200 h-full overflow-auto flex justify-center items-start p-8">
                    <div className="relative">
                        {/* Preview label */}
                        <div className="absolute -top-6 left-0 flex items-center space-x-2">
                            <Eye size={14} className="text-gray-400" />
                            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Live Preview</span>
                        </div>
                        <div
                            ref={previewRef}
                            className="bg-white shadow-2xl origin-top"
                            style={{
                                width: '210mm',
                                minHeight: '297mm',
                                fontFamily: formData.fontFamily,
                            }}
                        >
                            {renderTemplate()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
