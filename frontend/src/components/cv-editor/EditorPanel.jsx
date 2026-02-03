import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2 } from 'lucide-react';

const SectionItem = ({ id, section, index, register, control, remove, update, watch }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: section.id });

    // Nested Field Array for Items within a Section
    const { fields: items, append, remove: removeItem } = useFieldArray({
        control,
        name: `sections.${index}.items`
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const handleAddItem = () => {
        append({
            id: crypto.randomUUID(),
            title: '',
            subtitle: '',
            date: '',
            description: ''
        });
    };

    // Watch visibility to force re-render button state if needed, or just rely on prop
    const isVisible = watch(`sections.${index}.isVisible`);

    return (
        <div ref={setNodeRef} style={style} className="bg-white border rounded-lg mb-4 shadow-sm">
            <div className="flex items-center p-4 bg-gray-50 border-b rounded-t-lg">
                <div {...attributes} {...listeners} className="cursor-move mr-3 text-gray-400 hover:text-gray-600">
                    <GripVertical size={20} />
                </div>
                <h3 className="text-lg font-semibold flex-grow capitalize">{section.title}</h3>

                <div className="flex space-x-2">
                    <button
                        type="button"
                        onClick={() => update(index, { ...section, isVisible: !isVisible })}
                        className={`text-sm px-3 py-1 rounded-full ${isVisible ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}
                    >
                        {isVisible ? 'Visible' : 'Hidden'}
                    </button>
                    {section.isCustom && (
                        <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-red-400 hover:text-red-600 p-1"
                            title="Delete Section"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
            </div>

            {isVisible && (
                <div className="p-4 space-y-4">
                    {items.map((item, itemIndex) => (
                        <div key={item.id} className="border p-4 rounded bg-gray-50 relative group">
                            <button
                                type="button"
                                onClick={() => removeItem(itemIndex)}
                                className="absolute top-2 right-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                            >
                                <Trash2 size={16} />
                            </button>
                            <div className="grid grid-cols-2 gap-4 mb-2">
                                <input
                                    {...register(`sections.${index}.items.${itemIndex}.title`)}
                                    placeholder="Title (e.g. Company)"
                                    className="border p-2 rounded w-full"
                                />
                                <input
                                    {...register(`sections.${index}.items.${itemIndex}.subtitle`)}
                                    placeholder="Subtitle (e.g. Role)"
                                    className="border p-2 rounded w-full"
                                />
                            </div>
                            <div className="grid grid-cols-1 mb-2">
                                <input
                                    {...register(`sections.${index}.items.${itemIndex}.date`)}
                                    placeholder="Date / Range"
                                    className="border p-2 rounded w-full"
                                />
                            </div>
                            <textarea
                                {...register(`sections.${index}.items.${itemIndex}.description`)}
                                placeholder="Description"
                                className="border p-2 rounded w-full h-20"
                            />
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={handleAddItem}
                        className="flex items-center text-blue-600 font-semibold hover:bg-blue-50 px-3 py-2 rounded"
                    >
                        <Plus size={16} className="mr-2" /> Add Item
                    </button>
                </div>
            )}
        </div>
    );
};

const EditorPanel = ({ control, register, setValue, watch }) => {
    const { fields: sections, move, update, append } = useFieldArray({
        control,
        name: "sections"
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            const oldIndex = sections.findIndex((s) => s.id === active.id);
            const newIndex = sections.findIndex((s) => s.id === over.id);
            move(oldIndex, newIndex);
        }
    };

    const handleAddSection = () => {
        const title = prompt("Enter section name (e.g. Projects, Awards):");
        if (title) {
            append({
                id: crypto.randomUUID(),
                title,
                items: [],
                isVisible: true,
                isCustom: true
            });
        }
    };

    return (
        <div className="h-full overflow-y-auto p-6 bg-white border-r custom-scrollbar">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Editor</h2>

            {/* Theme & Template */}
            <div className="mb-8 p-4 bg-gray-50 rounded-xl border">
                <h3 className="font-semibold mb-4 text-gray-700">Customization</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Template</label>
                        <select
                            {...register("templateId")}
                            className="w-full border p-2 rounded"
                        >
                            <option value="modern">Modern</option>
                            <option value="classic">Classic</option>
                            <option value="vibrant">Vibrant</option>
                            <option value="minimal">Minimalist</option>
                            <option value="executive">Executive</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Theme Color</label>
                        <input
                            type="color"
                            {...register("themeColor")}
                            className="w-full h-10 border p-1 rounded cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Personal Info */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Personal Information</h3>
                <div className="space-y-4">
                    <input {...register("personalInfo.fullName")} placeholder="Full Name" className="w-full border p-3 rounded-lg" />
                    <input {...register("personalInfo.jobTitle")} placeholder="Job Title" className="w-full border p-3 rounded-lg" />
                    <div className="grid grid-cols-2 gap-4">
                        <input {...register("personalInfo.email")} placeholder="Email" className="w-full border p-3 rounded-lg" />
                        <input {...register("personalInfo.phone")} placeholder="Phone" className="w-full border p-3 rounded-lg" />
                    </div>
                    <input {...register("personalInfo.address")} placeholder="Address" className="w-full border p-3 rounded-lg" />
                    <textarea {...register("personalInfo.summary")} placeholder="Professional Summary" className="w-full border p-3 rounded-lg h-32" />
                </div>
            </div>

            {/* Draggable Sections */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="text-xl font-semibold text-gray-800">Sections</h3>
                    <button
                        onClick={handleAddSection}
                        type="button"
                        className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition font-medium flex items-center"
                    >
                        <Plus size={14} className="mr-1" /> Custom Section
                    </button>
                </div>
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={sections.map(s => s.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {sections.map((section, index) => (
                            <SectionItem
                                key={section.id}
                                id={section.id}
                                section={section}
                                index={index}
                                register={register}
                                control={control}
                                update={update}
                                watch={watch}
                                remove={item => console.log('Remove section logic if needed')} // 'remove' from useFieldArray is needed for custom sections
                            />
                        ))}
                    </SortableContext>
                </DndContext>
            </div>
        </div>
    );
};

export default EditorPanel;
