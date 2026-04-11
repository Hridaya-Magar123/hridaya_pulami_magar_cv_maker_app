import React, { useState, useEffect } from 'react';
import { useFieldArray } from 'react-hook-form';
import { getTemplates, suggestSummary, suggestDescription, suggestSkills } from '../../api';
import AiSuggestionButton from './AiSuggestionButton';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2, ChevronDown, ChevronUp, X, Settings2 } from 'lucide-react';
import { useDialog } from '../../context/DialogContext';

/* ─────────────── Shared Styles ─────────────── */
const inputClass = "w-full bg-transparent border-b-2 border-gray-200 py-2.5 px-1 text-gray-800 placeholder-gray-300 focus:border-indigo-400 focus:outline-none transition-colors text-sm";
const labelClass = "block text-xs font-semibold text-slate-700 mb-1 italic";
const accentColor = "#1e2a4a";
const navyColor = "#1e2a4a";

/* ─────────────── SECTION DESCRIPTIONS ─────────────── */
const SECTION_META = {
    social: { accent: "Links", desc: "Select your social platform and add links" },
    experience: { accent: "Experiences", desc: "List your work experience, from the most recent to the oldest." },
    education: { accent: "", desc: "Add your educational details, including your current enrollments." },
    projects: { accent: "", desc: "Add your noteworthy recent projects." },
    skills: { accent: "", desc: "Highlight your relevant professional key skills and proficiencies." },
    certifications: { accent: "", desc: "Provide a concise overview of your training or certification." },
    languages: { accent: "", desc: "Display your language abilities." },
    references: { accent: "", desc: "Include references from colleagues, employers, or professors to support your credentials." },
    custom: { accent: "", desc: "" },
};

/* ─────────────── Item Field Components ─────────────── */
const SocialLinkFields = ({ index, itemIndex, register }) => (
    <div className="space-y-4">
        <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="eg LinkedIn, GitHub" className={inputClass} />
        <input {...register(`sections.${index}.items.${itemIndex}.url`)} placeholder="eg https://www.facebook.com/user" className={inputClass} />
    </div>
);

const ExperienceFields = ({ index, itemIndex, register, watch, setValue }) => (
    <div className="space-y-4">
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Job Title</label>
                <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="Frontend Developer" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Organization Name</label>
                <input {...register(`sections.${index}.items.${itemIndex}.subtitle`)} placeholder="ABC Company" className={inputClass} />
            </div>
        </div>
        <div>
            <label className={labelClass}>Location</label>
            <input {...register(`sections.${index}.items.${itemIndex}.location`)} placeholder="Jhapa, Nepal" className={inputClass} />
        </div>
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Start Date</label>
                <input {...register(`sections.${index}.items.${itemIndex}.startDate`)} type="date" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>End Date</label>
                <input {...register(`sections.${index}.items.${itemIndex}.endDate`)} type="date"
                    disabled={watch(`sections.${index}.items.${itemIndex}.currentlyEmployed`)}
                    className={`${inputClass} disabled:opacity-40`} />
            </div>
        </div>
        <div className="flex items-center justify-center gap-3 py-1">
            <button
                type="button"
                onClick={() => {
                    const current = watch(`sections.${index}.items.${itemIndex}.currentlyEmployed`);
                    setValue(`sections.${index}.items.${itemIndex}.currentlyEmployed`, !current);
                }}
                className={`relative w-11 h-6 rounded-full transition-colors ${watch(`sections.${index}.items.${itemIndex}.currentlyEmployed`) ? 'bg-indigo-500' : 'bg-gray-300'}`}
            >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${watch(`sections.${index}.items.${itemIndex}.currentlyEmployed`) ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-sm text-gray-600">Currently Employed</span>
        </div>
        <div>
            <div className="flex items-center justify-between">
                <label className={labelClass}>Work Description</label>
                <AiSuggestionButton
                    label="AI Improve"
                    variant="icon"
                    apiCall={() => suggestDescription({
                        sectionType: 'experience',
                        title: watch(`sections.${index}.items.${itemIndex}.title`) || '',
                        subtitle: watch(`sections.${index}.items.${itemIndex}.subtitle`) || '',
                        currentDescription: watch(`sections.${index}.items.${itemIndex}.description`) || '',
                    })}
                    onApply={(text) => setValue(`sections.${index}.items.${itemIndex}.description`, text)}
                />
            </div>
            <textarea {...register(`sections.${index}.items.${itemIndex}.description`)} placeholder="Describe your role and achievements..." className={`${inputClass} !border-2 !border-gray-200 !rounded-lg h-28 resize-none p-3`} />
        </div>
    </div>
);

const EducationFields = ({ index, itemIndex, register, watch, setValue }) => (
    <div className="space-y-4">
        <div>
            <label className={labelClass}>School Name</label>
            <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="Horizon University" className={inputClass} />
        </div>
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Course/Degree</label>
                <input {...register(`sections.${index}.items.${itemIndex}.subtitle`)} placeholder="BSc (Hons) Computing" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>School Location</label>
                <input {...register(`sections.${index}.items.${itemIndex}.location`)} placeholder="Emerald City, Nepal" className={inputClass} />
            </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Start Year</label>
                <input {...register(`sections.${index}.items.${itemIndex}.startDate`)} placeholder="2020" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>End Year</label>
                <input {...register(`sections.${index}.items.${itemIndex}.endDate`)} placeholder="2024"
                    disabled={watch(`sections.${index}.items.${itemIndex}.currentlyStudying`)}
                    className={`${inputClass} disabled:opacity-40`} />
            </div>
        </div>
        <div className="flex items-center justify-center gap-3 py-1">
            <button
                type="button"
                onClick={() => {
                    const current = watch(`sections.${index}.items.${itemIndex}.currentlyStudying`);
                    setValue(`sections.${index}.items.${itemIndex}.currentlyStudying`, !current);
                }}
                className={`relative w-11 h-6 rounded-full transition-colors ${watch(`sections.${index}.items.${itemIndex}.currentlyStudying`) ? 'bg-indigo-500' : 'bg-gray-300'}`}
            >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${watch(`sections.${index}.items.${itemIndex}.currentlyStudying`) ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-sm text-gray-600">Currently study here</span>
        </div>
    </div>
);

const ProjectFields = ({ index, itemIndex, register, watch, setValue }) => (
    <div className="space-y-4">
        <div>
            <label className={labelClass}>Project Title</label>
            <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="Resume Generator" className={inputClass} />
        </div>
        <div>
            <div className="flex items-center justify-between">
                <label className={labelClass}>Project Summary</label>
                <AiSuggestionButton
                    label="AI Improve"
                    variant="icon"
                    apiCall={() => suggestDescription({
                        sectionType: 'project',
                        title: watch(`sections.${index}.items.${itemIndex}.title`) || '',
                        subtitle: watch(`sections.${index}.items.${itemIndex}.subtitle`) || '',
                        currentDescription: watch(`sections.${index}.items.${itemIndex}.description`) || '',
                    })}
                    onApply={(text) => setValue(`sections.${index}.items.${itemIndex}.description`, text)}
                />
            </div>
            <textarea {...register(`sections.${index}.items.${itemIndex}.description`)} placeholder="Describe the project..." className={`${inputClass} !border-2 !border-gray-200 !rounded-lg h-28 resize-none p-3`} />
        </div>
        <div>
            <label className={labelClass}>Project Link</label>
            <input {...register(`sections.${index}.items.${itemIndex}.url`)} placeholder="https://projectlink.com" className={inputClass} />
        </div>
    </div>
);

const SkillFields = ({ index, itemIndex, register }) => (
    <div className="space-y-3">
        <div>
            <label className={labelClass}>Skill Title:</label>
            <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="Programming Skills" className={inputClass} />
        </div>
    </div>
);

const CertificationFields = ({ index, itemIndex, register }) => (
    <div className="space-y-4">
        <div>
            <label className={labelClass}>Certificate Title</label>
            <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="AWS Solutions Architect" className={inputClass} />
        </div>
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Organization/Institution</label>
                <input {...register(`sections.${index}.items.${itemIndex}.subtitle`)} placeholder="Amazon Web Services" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Certificate Date</label>
                <input {...register(`sections.${index}.items.${itemIndex}.date`)} type="date" className={inputClass} />
            </div>
        </div>
        <div>
            <label className={labelClass}>Certificate URL</label>
            <input {...register(`sections.${index}.items.${itemIndex}.url`)} placeholder="https://certificate-url.com" className={inputClass} />
        </div>
    </div>
);

const LanguageFields = ({ index, itemIndex, register }) => (
    <div>
        <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="English" className={inputClass} />
    </div>
);

const ReferenceFields = ({ index, itemIndex, register }) => (
    <div className="space-y-4">
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Full Name</label>
                <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="Dr. Jane Smith" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Relationship to Reference</label>
                <input {...register(`sections.${index}.items.${itemIndex}.subtitle`)} placeholder="Former Manager" className={inputClass} />
            </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Organization/Institution</label>
                <input {...register(`sections.${index}.items.${itemIndex}.company`)} placeholder="TechCorp Inc." className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Email</label>
                <input {...register(`sections.${index}.items.${itemIndex}.email`)} placeholder="jane@company.com" className={inputClass} />
            </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Phone</label>
                <input {...register(`sections.${index}.items.${itemIndex}.phone`)} placeholder="+1 234 567 890" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Social Link</label>
                <input {...register(`sections.${index}.items.${itemIndex}.socialLink`)} placeholder="https://linkedin.com/in/..." className={inputClass} />
            </div>
        </div>
    </div>
);

const StandardItemFields = ({ index, itemIndex, register }) => (
    <div className="space-y-4">
        <div className="grid grid-cols-2 gap-5">
            <div>
                <label className={labelClass}>Title</label>
                <input {...register(`sections.${index}.items.${itemIndex}.title`)} placeholder="Title" className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Subtitle</label>
                <input {...register(`sections.${index}.items.${itemIndex}.subtitle`)} placeholder="Subtitle" className={inputClass} />
            </div>
        </div>
        <div>
            <label className={labelClass}>Date</label>
            <input {...register(`sections.${index}.items.${itemIndex}.date`)} placeholder="Date" className={inputClass} />
        </div>
        <div>
            <label className={labelClass}>Description</label>
            <textarea {...register(`sections.${index}.items.${itemIndex}.description`)} placeholder="Description" className={`${inputClass} !border-2 !border-gray-200 !rounded-lg h-20 resize-none p-3`} />
        </div>
    </div>
);

/* ─────────────── Section Item (Sortable) ─────────────── */
const SectionItem = ({ section, index, register, control, update, watch, setValue, remove: removeSection }) => {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });
    const { fields: items, append, remove: removeItem } = useFieldArray({ control, name: `sections.${index}.items` });
    const [isExpanded, setIsExpanded] = useState(true);
    const [showSpacing, setShowSpacing] = useState(false);
    const { showConfirm } = useDialog();

    const style = { transform: CSS.Transform.toString(transform), transition };

    const handleAddItem = () => {
        append({
            id: crypto.randomUUID(), title: '', subtitle: '', date: '', startDate: '', endDate: '',
            description: '', url: '', location: '', currentlyEmployed: false, currentlyStudying: false,
            email: '', phone: '', socialLink: '', company: ''
        });
        setIsExpanded(true);
    };

    const isVisible = watch(`sections.${index}.isVisible`);
    const toggleVisibility = (e) => { e.stopPropagation(); update(index, { ...section, isVisible: !isVisible }); };

    const meta = SECTION_META[section.type] || SECTION_META.custom;
    const titleParts = section.title.split(' ');
    const mainTitle = titleParts.slice(0, -1).join(' ') || section.title;
    const accentTitle = meta.accent || (titleParts.length > 1 ? titleParts[titleParts.length - 1] : '');

    const renderItemFields = (itemIndex) => {
        const props = { index, itemIndex, register, watch, setValue };
        switch (section.type) {
            case 'social': return <SocialLinkFields {...props} />;
            case 'experience': return <ExperienceFields {...props} />;
            case 'education': return <EducationFields {...props} />;
            case 'projects': return <ProjectFields {...props} />;
            case 'skills': return <SkillFields {...props} />;
            case 'certifications': return <CertificationFields {...props} />;
            case 'languages': return <LanguageFields {...props} />;
            case 'references': return <ReferenceFields {...props} />;
            default: return <StandardItemFields {...props} />;
        }
    };

    const addLabel = {
        social: 'Add more social link',
        experience: 'Add More Experience',
        education: 'Add More Education',
        projects: 'Add More Project',
        skills: 'Add New Skill',
        certifications: 'Add More Certificate',
        languages: 'Add More Language',
        references: 'Add More Reference',
    }[section.type] || 'Add Item';

    return (
        <div ref={setNodeRef} style={style} className="mb-10">
            {/* Section Header */}
            <div className="flex items-start justify-between mb-1">
                <div
                    className="flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div {...attributes} {...listeners} className="cursor-move text-gray-300 hover:text-gray-500 mt-1" onClick={e => e.stopPropagation()}>
                        <GripVertical size={18} />
                    </div>
                    <div>
                        <h3 className="text-xl font-extrabold" style={{ color: navyColor }}>
                            {mainTitle}{' '}
                            {accentTitle && <span style={{ color: accentColor }}>{accentTitle}</span>}
                        </h3>
                        {meta.desc && <p className="text-xs text-gray-400 mt-0.5">{meta.desc}</p>}
                    </div>
                </div>
                <div className="flex items-center gap-2 mt-1">
                    <button type="button" onClick={toggleVisibility}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold transition ${isVisible ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-gray-100 text-gray-400 border border-gray-200'}`}
                    >
                        {isVisible ? 'Visible' : 'Hidden'}
                    </button>
                    {section.isCustom && (
                        <button type="button" onClick={async (e) => { e.stopPropagation(); if (await showConfirm('Delete this section?', 'Confirm Delete')) removeSection(index); }}
                            className="text-red-400 hover:text-red-600 p-1">
                            <Trash2 size={16} />
                        </button>
                    )}
                    <button type="button" onClick={(e) => { e.stopPropagation(); setShowSpacing(!showSpacing); }}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold transition flex items-center gap-1 ${showSpacing ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-gray-100 text-gray-400 border border-gray-200 hover:bg-gray-200'}`}
                    >
                        <Settings2 size={12} />
                        Spacing
                    </button>
                </div>
            </div>

            {/* Spacing Controls */}
            {showSpacing && (
                <div className="mt-3 p-4 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 rounded-xl border border-indigo-100">
                    <p className="text-xs font-semibold text-indigo-600 mb-3 uppercase tracking-wider">Section Spacing (px)</p>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { label: 'Top', field: 'marginTop' },
                            { label: 'Bottom', field: 'marginBottom' },
                            { label: 'Left', field: 'paddingLeft' },
                            { label: 'Right', field: 'paddingRight' },
                        ].map(({ label, field }) => (
                            <div key={field}>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-medium text-gray-600">{label}</label>
                                    <span className="text-xs font-mono text-indigo-500 bg-white px-1.5 py-0.5 rounded border border-indigo-100">
                                        {watch(`sections.${index}.spacing.${field}`) || 0}px
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="60"
                                    step="2"
                                    {...register(`sections.${index}.spacing.${field}`, { valueAsNumber: true })}
                                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Items */}
            {isExpanded && (
                <div className="mt-4 space-y-4">
                    {items.map((item, itemIndex) => (
                        <div key={item.id} className="relative bg-white rounded-2xl border border-gray-100 shadow-sm p-5 group"
                            style={{ borderLeft: `3px solid ${accentColor}20` }}>
                            {/* Collapse / Delete button */}
                            <button type="button" onClick={() => removeItem(itemIndex)}
                                className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center transition hover:bg-red-50"
                                style={{ color: accentColor }}
                            >
                                <ChevronDown size={18} />
                            </button>
                            {renderItemFields(itemIndex)}
                        </div>
                    ))}

                    {/* Add Button */}
                    <div className="flex justify-center gap-3 pt-2">
                        <button type="button" onClick={handleAddItem}
                            className="flex items-center gap-2 text-sm font-semibold transition hover:opacity-80"
                            style={{ color: navyColor }}
                        >
                            <span className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: navyColor }}>
                                <Plus size={14} />
                            </span>
                            {addLabel}
                        </button>
                        {section.type === 'skills' && (
                            <AiSuggestionButton
                                label="AI Suggest Skills"
                                variant="button"
                                apiCall={() => {
                                    const jobTitle = watch('personalInfo.jobTitle') || '';
                                    const experienceSections = watch('sections')?.filter(s => s.type === 'experience') || [];
                                    const experiences = experienceSections.flatMap(s => s.items || []);
                                    const currentSkills = items.map(item => watch(`sections.${index}.items.${item.id || items.indexOf(item)}.title`)).filter(Boolean);
                                    return suggestSkills({ jobTitle, experiences, currentSkills });
                                }}
                                onApply={(skills) => {
                                    if (Array.isArray(skills)) {
                                        skills.forEach(skill => {
                                            append({
                                                id: crypto.randomUUID(),
                                                title: skill,
                                                subtitle: '', date: '', startDate: '', endDate: '',
                                                description: '', url: '', location: '',
                                                currentlyEmployed: false, currentlyStudying: false,
                                                email: '', phone: '', socialLink: '', company: ''
                                            });
                                        });
                                    }
                                }}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

/* ─────────────── Template Selection Modal ─────────────── */
const BUILT_IN_TEMPLATES = [
    { value: 'modern', label: 'Modern' },
    { value: 'classic', label: 'Classic' },
    { value: 'vibrant', label: 'Vibrant' },
    { value: 'minimal', label: 'Minimalist' },
    { value: 'executive', label: 'Executive' },
];

const TemplateModal = ({ isOpen, onClose, onSelect, currentTemplate, adminTemplates }) => {
    if (!isOpen) return null;

    const allTemplates = [
        ...BUILT_IN_TEMPLATES.map(t => ({ ...t, isBuiltIn: true })),
        ...adminTemplates.map(t => ({ value: `admin-${t._id}`, label: t.name, layout: t.layout, themeColor: t.themeColor, isBuiltIn: false, template: t })),
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-[700px] max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h3 className="text-xl font-extrabold">
                        <span style={{ color: navyColor }}>Select </span>
                        <span style={{ color: accentColor }}>Templates</span>
                    </h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-100 transition">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto max-h-[65vh]">
                    <div className="grid grid-cols-3 gap-4">
                        {allTemplates.map(t => (
                            <button key={t.value} onClick={() => { onSelect(t); onClose(); }}
                                className={`relative rounded-xl border-2 p-3 transition hover:shadow-md ${currentTemplate === t.value ? 'border-red-400 shadow-md' : 'border-gray-100 hover:border-gray-200'}`}
                            >
                                {/* Mini preview placeholder */}
                                <div className="w-full aspect-[3/4] rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 mb-2 flex items-center justify-center overflow-hidden">
                                    <div className="w-[90%] h-[90%] bg-white rounded shadow-sm border flex flex-col p-2">
                                        <div className="h-2 w-12 rounded-full mb-1" style={{ backgroundColor: t.themeColor || (t.value === 'modern' ? '#2563eb' : t.value === 'classic' ? '#374151' : t.value === 'vibrant' ? '#e74c5e' : t.value === 'minimal' ? '#64748b' : '#7c3aed') }} />
                                        <div className="h-1.5 w-16 bg-gray-200 rounded-full mb-1" />
                                        <div className="h-1 w-14 bg-gray-100 rounded-full mb-2" />
                                        <div className="flex-1 flex gap-1">
                                            {(t.value === 'modern' || t.layout === 'modern') ? (
                                                <>
                                                    <div className="w-1/3 rounded" style={{ backgroundColor: (t.themeColor || '#2563eb') + '20' }} />
                                                    <div className="w-2/3 space-y-1">
                                                        <div className="h-1 w-full bg-gray-100 rounded-full" />
                                                        <div className="h-1 w-3/4 bg-gray-100 rounded-full" />
                                                        <div className="h-1 w-1/2 bg-gray-100 rounded-full" />
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="w-full space-y-1">
                                                    <div className="h-1 w-full bg-gray-100 rounded-full" />
                                                    <div className="h-1 w-3/4 bg-gray-100 rounded-full" />
                                                    <div className="h-1 w-1/2 bg-gray-100 rounded-full" />
                                                    <div className="h-1 w-full bg-gray-100 rounded-full" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-gray-700 text-center">{t.label}</p>
                                {!t.isBuiltIn && (
                                    <span className="absolute top-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-600 font-semibold">Admin</span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ─────────────── Main EditorPanel ─────────────── */
const EditorPanel = ({ control, register, setValue, watch, reset, defaultValues }) => {
    const { fields: sections, move, update, append, remove } = useFieldArray({ control, name: "sections" });
    const [adminTemplates, setAdminTemplates] = useState([]);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [activeTemplateSource, setActiveTemplateSource] = useState(null);
    const { showConfirm } = useDialog();

    useEffect(() => {
        const fetchAdminTemplates = async () => {
            try {
                const { data } = await getTemplates();
                setAdminTemplates(data.filter(t => t.isActive));
            } catch (err) { console.error('Failed to fetch admin templates', err); }
        };
        fetchAdminTemplates();
    }, []);

    const handleTemplateSelect = (t) => {
        setActiveTemplateSource(t.value);
        if (t.isBuiltIn) {
            setValue('templateId', t.value);

            // Set reasonable default colors for built-in templates
            const defaultColors = {
                'modern': '#2563eb',
                'classic': '#374151',
                'vibrant': '#e74c5e',
                'minimal': '#64748b',
                'executive': '#7c3aed'
            };
            setValue('themeColor', defaultColors[t.value] || '#2563eb');

            // Reset custom spacings so admin template styles don't bleed back into built-in templates
            const currentSections = watch('sections');
            if (currentSections && currentSections.length > 0) {
                const newSections = currentSections.map(cs => ({
                    ...cs,
                    spacing: { marginTop: 0, marginBottom: 0, paddingLeft: 0, paddingRight: 0 }
                }));
                setValue('sections', newSections);
            }
        } else {
            setValue('templateId', t.template.layout);
            setValue('themeColor', t.template.themeColor);
            if (t.template.sections?.length > 0) {
                const currentSections = watch('sections');
                const newSections = t.template.sections.map(ts => {
                    const existing = currentSections.find(cs => cs.id === ts.id);
                    return existing
                        ? { ...existing, isVisible: ts.isVisible, spacing: ts.spacing || existing.spacing }
                        : { id: ts.id, type: ts.type, title: ts.title, isVisible: ts.isVisible, spacing: ts.spacing, items: [] };
                });
                setValue('sections', newSections);
            }
        }
    };

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            const oldIndex = sections.findIndex(s => s.id === active.id);
            const newIndex = sections.findIndex(s => s.id === over.id);
            move(oldIndex, newIndex);
        }
    };

    const handleAddSection = () => {
        const title = prompt("Enter section name:");
        if (title) {
            append({ id: crypto.randomUUID(), title, items: [], isVisible: true, isCustom: true, type: 'custom' });
        }
    };

    const handleClear = async () => {
        if (await showConfirm("Are you sure you want to clear the entire form? This action cannot be undone.", "Clear Form")) {
            reset(defaultValues);
        }
    };

    return (
        <div className="h-full overflow-y-auto custom-scrollbar" style={{ backgroundColor: '#f5f7ff' }}>
            {/* Top Bar — Template Select & Clear */}
            <div className="sticky top-0 z-10 border-b px-6 py-3 flex items-center justify-between" style={{ backgroundColor: '#f5f7ff' }}>
                <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setShowTemplateModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition shadow-sm"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
                        Select Template
                    </button>
                    <div className="flex items-center gap-2">
                        <input type="color" {...register("themeColor")} className="w-8 h-8 border-0 rounded cursor-pointer p-0" />
                    </div>
                </div>
                <button type="button" onClick={handleClear}
                    className="px-4 py-2 text-white text-xs font-semibold rounded-full transition hover:opacity-90 shadow"
                    style={{ backgroundColor: navyColor }}
                >
                    Clear Form
                </button>
            </div>

            <div className="p-6 pb-16">
                {/* ─── Personal Details ─── */}
                <div className="mb-10">
                    <h3 className="text-xl font-extrabold mb-0.5" style={{ color: navyColor }}>
                        Personal <span style={{ color: accentColor }}>Details</span>
                    </h3>
                    <p className="text-xs text-gray-400 mb-5">How do you want employers to contact you</p>

                    <div className="space-y-4">
                        <div>
                            <label className={labelClass}>Job Title</label>
                            <input {...register("personalInfo.jobTitle")} placeholder="Front-end Developer" className={inputClass} />
                        </div>
                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>First Name</label>
                                <input {...register("personalInfo.fullName")} placeholder="Peter" className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Address</label>
                                <input {...register("personalInfo.address")} placeholder="Mystic Valley, Nepal" className={inputClass} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>Email</label>
                                <input {...register("personalInfo.email")} placeholder="peter33@gmail.com" className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Phone</label>
                                <input {...register("personalInfo.phone")} placeholder="+977 9990009900" className={inputClass} />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs text-gray-400 italic">Write a short summary telling more about yourself, your strengths and experience.</p>
                                <AiSuggestionButton
                                    label="AI Write"
                                    variant="button"
                                    apiCall={() => {
                                        const experienceSections = watch('sections')?.filter(s => s.type === 'experience') || [];
                                        const experiences = experienceSections.flatMap(s => s.items || []);
                                        return suggestSummary({
                                            jobTitle: watch('personalInfo.jobTitle') || '',
                                            currentSummary: watch('personalInfo.summary') || '',
                                            experiences,
                                        });
                                    }}
                                    onApply={(text) => setValue('personalInfo.summary', text)}
                                />
                            </div>
                            <textarea {...register("personalInfo.summary")} placeholder="Passionate developer with..." className={`${inputClass} !border-2 !border-gray-200 !rounded-lg h-32 resize-none p-3`} />
                        </div>
                    </div>
                </div>

                {/* ─── Sections ─── */}
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                        {sections.map((section, index) => (
                            <SectionItem
                                key={section.id}
                                section={section}
                                index={index}
                                register={register}
                                control={control}
                                update={update}
                                watch={watch}
                                setValue={setValue}
                                remove={remove}
                            />
                        ))}
                    </SortableContext>
                </DndContext>

                {/* Add Custom Section */}
                <div className="flex justify-center mt-4">
                    <button type="button" onClick={handleAddSection}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition hover:opacity-90 shadow"
                        style={{ backgroundColor: navyColor }}
                    >
                        <Plus size={16} /> Add Custom Section
                    </button>
                </div>
            </div>

            {/* Template Modal */}
            <TemplateModal
                isOpen={showTemplateModal}
                onClose={() => setShowTemplateModal(false)}
                onSelect={handleTemplateSelect}
                currentTemplate={activeTemplateSource || watch('templateId')}
                adminTemplates={adminTemplates}
            />
        </div>
    );
};

export default EditorPanel;
