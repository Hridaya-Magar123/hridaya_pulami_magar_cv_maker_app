import React from 'react';

const ModernTemplate = ({ data, themeColor }) => {
    const { personalInfo, sections } = data;

    const sidebarSections = ['skills', 'certifications', 'languages', 'social'];
    const mainSections = ['experience', 'education', 'projects', 'references', 'custom'];

    return (
        <div className="w-full h-full bg-white text-gray-800 flex font-sans leading-relaxed">
            {/* Sidebar */}
            <div className="w-1/3 text-white p-8 flex flex-col" style={{ backgroundColor: themeColor }}>
                <div className="mb-8">
                    <div className="text-4xl font-bold uppercase tracking-wider mb-2 leading-tight">{personalInfo.fullName}</div>
                    <div className="text-lg opacity-90">{personalInfo.jobTitle}</div>
                </div>

                <div className="space-y-4 text-sm opacity-90 mb-8">
                    {personalInfo.email && <div className="break-words"><span className="font-semibold block mb-1">Email</span>{personalInfo.email}</div>}
                    {personalInfo.phone && <div><span className="font-semibold block mb-1">Phone</span>{personalInfo.phone}</div>}
                    {personalInfo.address && <div><span className="font-semibold block mb-1">Address</span>{personalInfo.address}</div>}
                </div>

                {/* Social Links */}
                {sections.filter(s => s.id === 'social-links' && s.isVisible && s.items.length > 0).map(section => (
                    <div key={section.id} className="mb-8">
                        <h3 className="text-xl font-semibold border-b border-white/30 pb-2 mb-4 uppercase">Social</h3>
                        <ul className="space-y-2 text-sm">
                            {section.items.map(item => (
                                <li key={item.id}>
                                    <a href={item.url} target="_blank" rel="noreferrer" className="hover:underline flex flex-col">
                                        <span className="font-semibold">{item.title}</span>
                                        <span className="opacity-75 text-xs truncate">{item.url}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

                {/* Sidebar Sections (Skills, Languages, Certifications) */}
                {sections.filter(s => ['skills', 'languages', 'certifications'].includes(s.type) && s.isVisible && s.items.length > 0).map(section => (
                    <div key={section.id} className="mb-8" style={{
                        marginTop: `${section.spacing?.marginTop || 0}px`,
                        marginBottom: `${(section.spacing?.marginBottom || 0) + 32}px`,
                        paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                        paddingRight: `${section.spacing?.paddingRight || 0}px`,
                    }}>
                        <h3 className="text-xl font-semibold border-b border-white/30 pb-2 mb-4 uppercase">{section.title}</h3>
                        <ul className="space-y-2">
                            {section.items.map(item => (
                                <li key={item.id}>
                                    <div className="font-semibold">{item.title}</div>
                                    {item.subtitle && <div className="text-xs opacity-75">{item.subtitle}</div>}
                                    {item.date && <div className="text-xs opacity-75">{item.date}</div>}
                                    {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-300 hover:text-blue-100 text-xs break-words hover:underline block mt-1">{item.url}</a>}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            {/* Main Content */}
            <div className="w-2/3 p-8">
                {personalInfo.summary && (
                    <div className="mb-8">
                        <h3 className="text-2xl font-bold text-gray-800 border-b-2 pb-2 mb-4 uppercase" style={{ borderColor: themeColor }}>Profile</h3>
                        <p className="text-gray-600 whitespace-pre-line text-justify">{personalInfo.summary}</p>
                    </div>
                )}

                {/* Main Sections (Experience, Education, Projects, References) */}
                {sections.filter(s => !sidebarSections.includes(s.type) && s.id !== 'social-links' && s.isVisible && s.items.length > 0).map(section => (
                    <div key={section.id} className="mb-8" style={{
                        marginTop: `${section.spacing?.marginTop || 0}px`,
                        marginBottom: `${(section.spacing?.marginBottom || 0) + 32}px`,
                        paddingLeft: `${section.spacing?.paddingLeft || 0}px`,
                        paddingRight: `${section.spacing?.paddingRight || 0}px`,
                    }}>
                        <h3 className="text-2xl font-bold text-gray-800 border-b-2 pb-2 mb-4 uppercase" style={{ borderColor: themeColor }}>
                            {section.title}
                        </h3>
                        <div className="space-y-6">
                            {section.items.map(item => (
                                <div key={item.id}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h4 className="text-lg font-bold text-gray-700">{item.title}</h4>
                                        <div className="text-sm text-gray-500 font-medium text-right">
                                            {item.startDate && item.endDate ? `${item.startDate} - ${item.currentlyEmployed || item.currentlyStudying ? 'Present' : item.endDate}` : item.date}
                                            {item.location && <div className="text-xs text-gray-400">{item.location}</div>}
                                        </div>
                                    </div>
                                    {item.subtitle && <div className="text-md font-semibold text-gray-600 mb-2">{item.subtitle}</div>}

                                    {/* References Specific */}
                                    {section.type === 'references' && (
                                        <div className="text-sm text-gray-600 grid grid-cols-2 gap-2 mt-2">
                                            {item.email && <div><span className="font-semibold">Email:</span> {item.email}</div>}
                                            {item.phone && <div><span className="font-semibold">Phone:</span> {item.phone}</div>}
                                            {item.company && <div><span className="font-semibold">Org:</span> {item.company}</div>}
                                            {item.socialLink && <div className="col-span-2"><span className="font-semibold">Social:</span> <a href={item.socialLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{item.socialLink}</a></div>}
                                        </div>
                                    )}

                                    {/* Projects Specific */}
                                    {section.type === 'projects' && item.url && (
                                        <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline block mb-1">{item.url}</a>
                                    )}

                                    <p className="text-gray-600 whitespace-pre-line text-sm">{item.description}</p>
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
