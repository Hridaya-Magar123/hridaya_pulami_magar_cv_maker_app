import React from 'react';

const VibrantTemplate = ({ data, themeColor }) => {
    const { personalInfo, sections } = data;

    return (
        <div className="w-full h-full bg-white text-gray-800 flex flex-col font-sans">
            {/* Header */}
            <div className="p-10 text-white" style={{ backgroundColor: themeColor }}>
                <h1 className="text-5xl font-extrabold uppercase tracking-tight mb-2">{personalInfo.fullName}</h1>
                <p className="text-2xl font-light opacity-90">{personalInfo.jobTitle}</p>

                <div className="flex flex-wrap gap-6 mt-6 text-sm font-medium opacity-90">
                    {personalInfo.email && <span>{personalInfo.email}</span>}
                    {personalInfo.phone && <span>{personalInfo.phone}</span>}
                    {personalInfo.address && <span>{personalInfo.address}</span>}
                </div>
            </div>

            <div className="flex flex-grow p-10 gap-10">
                {/* Left Column */}
                <div className="w-2/3 space-y-8">
                    {personalInfo.summary && (
                        <div>
                            <h3 className="text-xl font-bold uppercase mb-3 text-gray-400">Profile</h3>
                            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{personalInfo.summary}</p>
                        </div>
                    )}

                    {sections.filter(s => s.id !== 'skills' && s.isVisible).map(section => (
                        <div key={section.id} style={{
                            marginTop: `${section.spacing?.marginTop || 0}px`,
                            marginBottom: `${(section.spacing?.marginBottom || 0)}px`,
                            paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                            paddingRight: `${section.spacing?.paddingRight || 0}px`,
                        }}>
                            <h3 className="text-xl font-bold uppercase mb-4" style={{ color: themeColor }}>{section.title}</h3>
                            <div className="space-y-6">
                                {section.items.map(item => (
                                    <div key={item.id} className="relative pl-4 border-l-2" style={{ borderColor: themeColor }}>
                                        <div className="flex justify-between items-baseline">
                                            <h4 className="text-lg font-bold">{item.title}</h4>
                                            <span className="text-sm font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">{item.date}</span>
                                        </div>
                                        {item.subtitle && <div className="text-md font-semibold text-gray-600 italic mb-2">{item.subtitle}</div>}
                                        {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline block mb-1">{item.url}</a>}
                                        <p className="text-gray-600 text-sm mt-1 whitespace-pre-line">{item.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right Column */}
                <div className="w-1/3 space-y-8">
                    {sections.filter(s => s.id === 'skills' && s.isVisible).map(section => (
                        <div key={section.id} className="bg-gray-50 p-6 rounded-xl" style={{
                            marginTop: `${section.spacing?.marginTop || 0}px`,
                            marginBottom: `${(section.spacing?.marginBottom || 0)}px`,
                            paddingLeft: `${(section.spacing?.paddingLeft || 0) + 24}px`,
                            paddingRight: `${(section.spacing?.paddingRight || 0) + 24}px`,
                        }}>
                            <h3 className="text-xl font-bold uppercase mb-4 border-b-2 pb-2" style={{ borderColor: themeColor, color: themeColor }}>{section.title}</h3>
                            <div className="flex flex-wrap gap-2">
                                {section.items.map(item => (
                                    <span key={item.id} className="px-3 py-1 bg-white border border-gray-200 rounded-md font-medium text-sm shadow-sm">
                                        {item.title}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VibrantTemplate;
