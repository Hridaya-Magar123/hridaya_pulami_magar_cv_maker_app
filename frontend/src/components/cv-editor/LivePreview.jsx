import React, { forwardRef } from 'react';
import ModernTemplate from '../templates/ModernTemplate';
import ClassicTemplate from '../templates/ClassicTemplate';
import VibrantTemplate from '../templates/VibrantTemplate';
import MinimalTemplate from '../templates/MinimalTemplate';
import ExecutiveTemplate from '../templates/ExecutiveTemplate';

const LivePreview = forwardRef(({ data }, ref) => {
    const { templateId, themeColor } = data;

    const renderTemplate = () => {
        switch (templateId) {
            case 'modern':
                return <ModernTemplate data={data} themeColor={themeColor} />;
            case 'classic':
                return <ClassicTemplate data={data} themeColor={themeColor} />;
            case 'vibrant':
                return <VibrantTemplate data={data} themeColor={themeColor} />;
            case 'minimal':
                return <MinimalTemplate data={data} themeColor={themeColor} />;
            case 'executive':
                return <ExecutiveTemplate data={data} themeColor={themeColor} />;
            default:
                return <ModernTemplate data={data} themeColor={themeColor} />;
        }
    };

    return (
        <div className="flex justify-center p-8 bg-gray-100 min-h-full overflow-auto">
            <div
                ref={ref}
                className="bg-white shadow-2xl origin-top"
                style={{
                    width: '210mm', // A4 Width
                    minHeight: '297mm', // A4 Height
                }}
            >
                {renderTemplate()}
            </div>
        </div>
    );
});

export default LivePreview;
