import React from 'react';

const ClassicTemplate = ({ data, themeColor }) => {
    const { personalInfo, sections } = data;

    return (
        <div className="w-full h-full bg-white text-gray-900 p-12 font-serif">
            {/* Header */}
            <div className="text-center border-b-2 pb-6 mb-8" style={{ borderColor: themeColor }}>
                <h1 className="text-4xl font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>{personalInfo.fullName}</h1>
                <p className="text-xl italic text-gray-600 mb-4">{personalInfo.jobTitle}</p>

                <div className="flex justify-center space-x-6 text-sm text-gray-600">
                    {personalInfo.email && <span>{personalInfo.email}</span>}
                    {personalInfo.phone && <span>| {personalInfo.phone}</span>}
                    {personalInfo.address && <span>| {personalInfo.address}</span>}
                </div>
            </div>

            {/* Summary */}
            {personalInfo.summary && (
                <div className="mb-8 text-center max-w-2xl mx-auto">
                    <p className="leading-relaxed whitespace-pre-line">{personalInfo.summary}</p>
                </div>
            )}

            {/* Sections */}
            {sections.filter(s => s.isVisible).map(section => (
                <div key={section.id} className="mb-8" style={{
                    marginTop: `${section.spacing?.marginTop || 0}px`,
                    marginBottom: `${(section.spacing?.marginBottom || 0) + 32}px`,
                    paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                    paddingRight: `${section.spacing?.paddingRight || 0}px`,
                }}>
                    <h3 className="text-xl font-bold uppercase mb-4 flex items-center">
                        <span className="w-full border-t border-gray-300 mr-4"></span>
                        <span style={{ color: themeColor, whiteSpace: 'nowrap' }}>{section.title}</span>
                        <span className="w-full border-t border-gray-300 ml-4"></span>
                    </h3>

                    <div className="space-y-6">
                        {section.items.map(item => (
                            <div key={item.id} className="grid grid-cols-12 gap-4">
                                <div className="col-span-3 text-right text-gray-500 font-medium italic pt-1">
                                    {item.date}
                                </div>
                                <div className="col-span-9">
                                    <h4 className="font-bold text-lg">{item.title}</h4>
                                    {item.subtitle && <p className="text-gray-700 font-semibold mb-1">{item.subtitle}</p>}
                                    {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline block mb-1">{item.url}</a>}
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ClassicTemplate;
