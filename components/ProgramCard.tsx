
import React from 'react';
import type { ProgramStep } from '../types';
import { RobotIcon, UserIcon, CheckCircleIcon, CalendarIcon, ListIcon, TargetIcon, ClipboardIcon, ClockIcon, TrashIcon, EditIcon, QuestionMarkCircleIcon, SparklesIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface ProgramCardProps {
    step: ProgramStep;
    onToggleComplete?: (id: string) => void;
    onDelete?: (id:string) => void;
    onEdit?: (step: ProgramStep) => void;
    onAskAI?: (step: ProgramStep) => void;
    onAdjust?: (step: ProgramStep) => void;
    isReadOnly?: boolean;
}

const InfoPill: React.FC<{ icon: React.ReactNode, text: string }> = ({ icon, text }) => (
    <div className="flex items-center gap-2 bg-slate-700/50 px-3 py-1 rounded-full text-sm">
        {icon}
        <span className="text-slate-300">{text}</span>
    </div>
);

const ProgramCard: React.FC<ProgramCardProps> = ({ step, onToggleComplete, onDelete, onEdit, onAskAI, onAdjust, isReadOnly = false }) => {
    const { t } = useLanguage();
    const cardBorderColor = !isReadOnly && step.isCompleted ? 'border-green-500/60' : step.source === 'ai' ? 'border-cyan-500/40' : 'border-amber-500/40';
    const cardBgColor = !isReadOnly && step.isCompleted ? 'bg-slate-800/70' : 'bg-slate-800';

    return (
        <div className={`border ${cardBorderColor} ${cardBgColor} rounded-lg p-4 transition-all duration-300 shadow-md`}>
            <div className="flex justify-between items-start gap-4">
                <div className="flex-grow">
                     <h4 className={`font-bold text-lg ${!isReadOnly && step.isCompleted ? 'text-slate-400 line-through' : 'text-slate-100'}`}>
                        {step.title}
                    </h4>
                    <div className="flex items-center flex-wrap gap-2 mt-1 mb-3">
                         {step.source === 'ai' 
                            ? <InfoPill icon={<RobotIcon className="w-4 h-4 text-cyan-400" />} text={t('aiGenerated')} />
                            : <InfoPill icon={<UserIcon className="w-4 h-4 text-amber-400" />} text={t('myPlan')} />
                         }
                         <InfoPill icon={<CalendarIcon className="w-4 h-4 text-slate-400"/>} text={step.schedule} />
                         {step.startTime && step.endTime && (
                            <InfoPill icon={<ClockIcon className="w-4 h-4 text-slate-400"/>} text={`${step.startTime} - ${step.endTime}`} />
                         )}
                    </div>
                </div>
                {!isReadOnly && (
                     <div className="flex-shrink-0 flex items-center gap-1 sm:gap-2">
                        {onAskAI && (
                            <button
                                onClick={() => onAskAI(step)}
                                className="text-slate-400 hover:text-cyan-400 p-1 rounded-full transition-colors"
                                aria-label={t('askAI')}
                            >
                                <QuestionMarkCircleIcon className="w-6 h-6" />
                            </button>
                        )}
                        {step.source === 'ai' && onAdjust && (
                            <button
                                onClick={() => onAdjust(step)}
                                className="text-slate-400 hover:text-purple-400 p-1 rounded-full transition-colors"
                                aria-label={t('adjustPlanWithAI')}
                            >
                                <SparklesIcon className="w-5 h-5" />
                            </button>
                        )}
                        {onEdit && (
                            <button 
                                onClick={() => onEdit(step)} 
                                className="text-slate-400 hover:text-amber-400 p-1 rounded-full transition-colors"
                                aria-label={t('editPlan')}
                            >
                                <EditIcon className="w-5 h-5" />
                            </button>
                        )}
                        {onDelete && (
                             <button 
                                onClick={() => onDelete(step.id)} 
                                className="text-slate-400 hover:text-red-500 p-1 rounded-full transition-colors"
                                aria-label={t('deletePlan')}
                            >
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        )}
                        {onToggleComplete && (
                            <button 
                                onClick={() => onToggleComplete(step.id)} 
                                className="flex-shrink-0 ml-2"
                                aria-label={step.isCompleted ? t('markIncomplete') : t('markComplete')}
                            >
                                {step.isCompleted 
                                    ? <CheckCircleIcon className="w-8 h-8 text-green-500 transition-transform duration-200 hover:scale-110" /> 
                                    : <div className="w-8 h-8 rounded-full border-2 border-slate-500 bg-slate-700 transition-all duration-200 hover:bg-slate-600 hover:border-cyan-400" />}
                            </button>
                        )}
                    </div>
                )}
            </div>
            
            <div className="space-y-3 mt-2 text-slate-300">
                <div className="flex items-start gap-3">
                    <ClipboardIcon className="w-5 h-5 mt-1 text-slate-400 flex-shrink-0"/>
                    {step.details && Array.isArray(step.details) && step.details.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1">
                            {step.details.map((detail, i) => <li key={i}>{detail}</li>)}
                        </ul>
                    ) : (
                        <p className="italic text-slate-500">{t('noDetailsProvided')}</p>
                    )}
                </div>
                
                {step.items_needed && Array.isArray(step.items_needed) && step.items_needed.length > 0 && (
                    <div className="flex items-start gap-3">
                        <ListIcon className="w-5 h-5 mt-1 text-slate-400 flex-shrink-0"/>
                        <div>
                             <h5 className="font-semibold text-slate-400">{t('itemsNeeded')}:</h5>
                             <ul className="list-disc list-inside pl-2 text-slate-300">
                                {step.items_needed.map((item, i) => <li key={i}>{item}</li>)}
                            </ul>
                        </div>
                    </div>
                )}

                {step.key_points && Array.isArray(step.key_points) && step.key_points.length > 0 && (
                    <div className="flex items-start gap-3">
                        <TargetIcon className="w-5 h-5 mt-1 text-slate-400 flex-shrink-0"/>
                        <div>
                            <h5 className="font-semibold text-slate-400">{t('keyPoints')}:</h5>
                             <ul className="list-disc list-inside pl-2 text-slate-300">
                                {step.key_points.map((point, i) => <li key={i}>{point}</li>)}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProgramCard;
