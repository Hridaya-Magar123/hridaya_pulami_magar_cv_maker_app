import React from 'react';

const MinimalTemplate = ({ data, themeColor }) => {
    const { personalInfo, sections } = data;

    return (
        <div className="w-full h-full bg-white text-gray-900 p-16 font-sans">
            {/* Header */}
            <div className="text-center mb-16">
                <h1 className="text-4xl font-light tracking-[0.2em] uppercase mb-4">{personalInfo.fullName}</h1>
                <p className="text-lg text-gray-500 uppercase tracking-widest text-sm mb-6">{personalInfo.jobTitle}</p>

                <div className="flex justify-center flex-wrap gap-4 text-sm text-gray-400">
                    {personalInfo.email && <span>{personalInfo.email}</span>}
                    {personalInfo.phone && <span className="before:content-['•'] before:mr-4">{personalInfo.phone}</span>}
                    {personalInfo.address && <span className="before:content-['•'] before:mr-4">{personalInfo.address}</span>}
                </div>
            </div>

            {/* Content */}
            <div className="max-w-3xl mx-auto space-y-12">
                {personalInfo.summary && (
                    <div className="text-center">
                        <p className="text-gray-600 leading-loose italic whitespace-pre-line">"{personalInfo.summary}"</p>
                    </div>
                )}

                {/* All Sections rendered linearly but cleanly */}
                {sections.filter(s => s.isVisible).map(section => (
                    <div key={section.id} style={{
                        marginTop: `${section.spacing?.marginTop || 0}px`,
                        marginBottom: `${(section.spacing?.marginBottom || 0)}px`,
                        paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                        paddingRight: `${section.spacing?.paddingRight || 0}px`,
                    }}>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 text-center">{section.title}</h3>

                        {section.id === 'skills' ? (
                            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2">
                                {section.items.map(item => (
                                    <span key={item.id} className="text-gray-700">{item.title}</span>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {section.items.map(item => (
                                    <div key={item.id} className="grid grid-cols-4 gap-4">
                                        <div className="col-span-1 text-right text-gray-400 text-sm font-medium pt-1">
                                            {item.date}
                                        </div>
                                        <div className="col-span-3">
                                            <h4 className="font-bold text-gray-800 text-lg">{item.title}</h4>
                                            {item.subtitle && <p className="text-gray-600 mb-2">{item.subtitle}</p>}
                                            {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline block mb-1">{item.url}</a>}
                                            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{item.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MinimalTemplate;
