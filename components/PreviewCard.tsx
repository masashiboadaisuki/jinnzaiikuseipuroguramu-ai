import React from 'react';
import type { ProgramStep } from '../types';
import { CalendarIcon, ClockIcon, ListIcon, TargetIcon, ClipboardIcon } from './Icons';

interface PreviewCardProps {
    step: ProgramStep;
    title: string;
    titleColor: string;
}

const PreviewCard: React.FC<PreviewCardProps> = ({ step, title, titleColor }) => {
    return (
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 h-full flex flex-col">
            <h4 className={`font-bold mb-3 text-center ${titleColor}`}>{title}</h4>
            <div className="space-y-3 text-sm flex-grow">
                <p className="font-bold text-base text-slate-100">{step.title}</p>
                
                <div className="flex items-center gap-2 text-slate-400">
                    <CalendarIcon className="w-4 h-4 flex-shrink-0" />
                    <span>{step.schedule}</span>
                </div>
                
                {step.startTime && step.endTime && (
                    <div className="flex items-center gap-2 text-slate-400">
                        <ClockIcon className="w-4 h-4 flex-shrink-0" />
                        <span>{step.startTime} - {step.endTime}</span>
                    </div>
                )}

                {step.daysOfWeek && step.daysOfWeek.length > 0 && (
                     <div className="flex flex-wrap gap-1 mt-1">
                        {step.daysOfWeek.map(day => (
                            <span key={day} className="px-2 py-0.5 text-xs rounded-full bg-slate-700 text-slate-300">{day}</span>
                        ))}
                    </div>
                )}
                
                <div className="pt-2">
                    <div className="flex items-start gap-2">
                         <ClipboardIcon className="w-4 h-4 mt-0.5 text-slate-500 flex-shrink-0"/>
                         <ul className="list-disc list-inside text-slate-300 space-y-1">
                            {Array.isArray(step.details) && step.details.map((d, i) => <li key={i}>{d}</li>)}
                         </ul>
                    </div>
                </div>

                {Array.isArray(step.items_needed) && step.items_needed.length > 0 && (
                     <div className="pt-2">
                        <h5 className="font-semibold text-slate-400 mb-1">持ち物 (Items Needed):</h5>
                         <ul className="list-disc list-inside pl-4 text-slate-300 space-y-1">
                            {step.items_needed.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                )}

                {Array.isArray(step.key_points) && step.key_points.length > 0 && (
                     <div className="pt-2">
                        <h5 className="font-semibold text-slate-400 mb-1">注意点 (Key Points):</h5>
                         <ul className="list-disc list-inside pl-4 text-slate-300 space-y-1">
                            {step.key_points.map((point, i) => <li key={i}>{point}</li>)}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PreviewCard;
