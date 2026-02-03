import React from 'react';

const ModernTemplate = ({ data, themeColor }) => {
    const { personalInfo, sections } = data;

    return (
        <div className="w-full h-full bg-white text-gray-800 flex font-sans leading-relaxed">
            {/* Sidebar */}
            <div className="w-1/3 text-white p-8 flex flex-col" style={{ backgroundColor: themeColor }}>
                <div className="mb-8">
                    <div className="text-4xl font-bold uppercase tracking-wider mb-2">{personalInfo.fullName}</div>
                    <div className="text-lg opacity-90">{personalInfo.jobTitle}</div>
                </div>

                <div className="space-y-4 text-sm opacity-90">
                    {personalInfo.email && <div><span className="font-semibold block mb-1">Email</span>{personalInfo.email}</div>}
                    {personalInfo.phone && <div><span className="font-semibold block mb-1">Phone</span>{personalInfo.phone}</div>}
                    {personalInfo.address && <div><span className="font-semibold block mb-1">Address</span>{personalInfo.address}</div>}
                </div>

                <div className="mt-12">
                    {/* Render Skills on the sidebar if exists */}
                    {sections.filter(s => s.id === 'skills' && s.isVisible).map(section => (
                        <div key={section.id}>
                            <h3 className="text-xl font-semibold border-b border-white/30 pb-2 mb-4 uppercase">{section.title}</h3>
                            <ul className="list-disc list-inside space-y-1">
                                {section.items.map(item => (
                                    <li key={item.id}>{item.title}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="w-2/3 p-8">
                {personalInfo.summary && (
                    <div className="mb-8">
                        <h3 className="text-2xl font-bold text-gray-800 border-b-2 pb-2 mb-4" style={{ borderColor: themeColor }}>Profile</h3>
                        <p className="text-gray-600">{personalInfo.summary}</p>
                    </div>
                )}

                {/* Dynamic Sections (Experience, Education, Custom) - excluding Skills because it's in sidebar */}
                {sections.filter(s => s.id !== 'skills' && s.isVisible).map(section => (
                    <div key={section.id} className="mb-8">
                        <h3 className="text-2xl font-bold text-gray-800 border-b-2 pb-2 mb-4 uppercase" style={{ borderColor: themeColor }}>
                            {section.title}
                        </h3>
                        <div className="space-y-6">
                            {section.items.map(item => (
                                <div key={item.id}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h4 className="text-lg font-bold text-gray-700">{item.title}</h4>
                                        <span className="text-sm text-gray-500 font-medium">{item.date}</span>
                                    </div>
                                    {item.subtitle && <div className="text-md font-semibold text-gray-600 mb-2">{item.subtitle}</div>}
                                    <p className="text-gray-600 whitespace-pre-line">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ModernTemplate;
