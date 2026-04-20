import React from 'react';

const ExecutiveTemplate = ({ data, themeColor }) => {
    const { personalInfo, sections } = data;

    return (
        <div className="w-full h-full bg-white text-gray-900 p-12 font-serif">
            {/* Header */}
            <div className="border-b-4 border-gray-800 pb-6 mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-5xl font-bold uppercase mb-2">{personalInfo.fullName}</h1>
                    <p className="text-2xl italic text-gray-600">{personalInfo.jobTitle}</p>
                </div>
                <div className="text-right text-sm leading-relaxed text-gray-600">
                    {personalInfo.email && <div className="font-medium">{personalInfo.email}</div>}
                    {personalInfo.phone && <div>{personalInfo.phone}</div>}
                    {personalInfo.address && <div>{personalInfo.address}</div>}
                </div>
            </div>

            <div className="flex gap-8">
                {/* Main Content */}
                <div className="w-3/4 space-y-8">
                    {personalInfo.summary && (
                        <div>
                            <h3 className="text-lg font-bold uppercase border-b border-gray-300 mb-3 text-gray-800">Professional Profile</h3>
                            <p className="text-gray-700 text-justify whitespace-pre-line">{personalInfo.summary}</p>
                        </div>
                    )}

                    {sections.filter(s => s.id !== 'skills' && s.isVisible).map(section => (
                        <div key={section.id} style={{
                            marginTop: `${section.spacing?.marginTop || 0}px`,
                            marginBottom: `${(section.spacing?.marginBottom || 0)}px`,
                            paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                            paddingRight: `${section.spacing?.paddingRight || 0}px`,
                        }}>
                            <h3 className="text-lg font-bold uppercase border-b border-gray-300 mb-4 text-gray-800">{section.title}</h3>
                            <div className="space-y-5">
                                {section.items.map(item => (
                                    <div key={item.id}>
                                        <div className="flex justify-between font-bold text-gray-900 mb-1">
                                            <h4>{item.title}</h4>
                                            <span>{item.date}</span>
                                        </div>
                                        {item.subtitle && <div className="italic text-gray-700 mb-1">{item.subtitle}</div>}
                                        {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline block mb-1">{item.url}</a>}
                                        <p className="text-gray-700 text-sm text-justify whitespace-pre-line">{item.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Sidebar (Skills & Extra Custom Sections placed here nicely) */}
                <div className="w-1/4 bg-gray-50 p-4 pt-0">
                    <div className="mt-4">
                        {sections.filter(s => s.id === 'skills' && s.isVisible).map(section => (
                            <div key={section.id} className="mb-8" style={{
                                marginTop: `${section.spacing?.marginTop || 0}px`,
                                marginBottom: `${(section.spacing?.marginBottom || 0) + 32}px`,
                                paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                                paddingRight: `${section.spacing?.paddingRight || 0}px`,
                            }}>
                                <h3 className="text-md font-bold uppercase border-b-2 border-gray-800 mb-3 pb-1">{section.title}</h3>
                                <ul className="space-y-2 text-sm">
                                    {section.items.map(item => (
                                        <li key={item.id} className="flex items-center">
                                            <span className="w-2 h-2 bg-gray-800 mr-2 rounded-full"></span>
                                            {item.title}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExecutiveTemplate;
