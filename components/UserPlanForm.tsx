
import React, { useState, useEffect } from 'react';
import type { ProgramStep, DayOfWeek } from '../types';
import { generateSingleStep } from '../services/geminiService';
import { SparklesIcon, LoadingIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';


interface UserPlanFormProps {
    onSave: (plan: Omit<ProgramStep, 'id' | 'isCompleted' | 'source'>) => void;
    onClose: () => void;
    initialData?: ProgramStep | null;
}

const UserPlanForm: React.FC<UserPlanFormProps> = ({ onSave, onClose, initialData = null }) => {
    const { lang, t } = useLanguage();
    const isEditing = !!initialData;
    
    // Form state
    const [title, setTitle] = useState('');
    const [schedule, setSchedule] = useState('');
    const [details, setDetails] = useState('');
    const [itemsNeeded, setItemsNeeded] = useState('');
    const [keyPoints, setKeyPoints] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [daysOfWeek, setDaysOfWeek] = useState<ProgramStep['daysOfWeek']>([]);

    // AI Assist state
    const [aiPrompt, setAiPrompt] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);

    const ALL_DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title);
            setSchedule(initialData.schedule);
            setDetails(initialData.details && Array.isArray(initialData.details) ? initialData.details.join('\n') : '');
            setItemsNeeded(initialData.items_needed && Array.isArray(initialData.items_needed) ? initialData.items_needed.join('\n') : '');
            setKeyPoints(initialData.key_points && Array.isArray(initialData.key_points) ? initialData.key_points.join('\n') : '');
            setStartTime(initialData.startTime || '');
            setEndTime(initialData.endTime || '');
            setDaysOfWeek(initialData.daysOfWeek && Array.isArray(initialData.daysOfWeek) ? initialData.daysOfWeek : []);
        } else {
            // Reset form for "add new" mode
            setTitle('');
            setSchedule('');
            setDetails('');
            setItemsNeeded('');
            setKeyPoints('');
            setStartTime('');
            setEndTime('');
            setDaysOfWeek([]);
            setAiPrompt('');
            setAiError(null);
        }
    }, [initialData]);
    
    const handleGenerateWithAi = async () => {
        if (!aiPrompt.trim()) return;
        
        setIsAiLoading(true);
        setAiError(null);
        try {
            const result = await generateSingleStep(aiPrompt, lang);
            setTitle(result.title);
            setSchedule(result.schedule);
            setDetails(Array.isArray(result.details) ? result.details.join('\n') : '');
            setItemsNeeded(Array.isArray(result.items_needed) ? result.items_needed.join('\n') : '');
            setKeyPoints(Array.isArray(result.key_points) ? result.key_points.join('\n') : '');
            setStartTime(result.startTime || '');
            setEndTime(result.endTime || '');
            setDaysOfWeek(result.daysOfWeek || []);
        } catch (e: any) {
            setAiError(e.message || t('errorAIGeneration'));
        } finally {
            setIsAiLoading(false);
        }
    };


    const handleDayChange = (day: DayOfWeek) => {
        setDaysOfWeek(prev => {
            if (!prev) return [day];
            return prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day];
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !schedule.trim() || !details.trim()) return;
        
        onSave({
            title,
            schedule,
            details: details.split('\n').filter(s => s.trim()),
            items_needed: itemsNeeded.split('\n').filter(s => s.trim()),
            key_points: keyPoints.split('\n').filter(s => s.trim()),
            startTime: startTime || undefined,
            endTime: endTime || undefined,
            daysOfWeek: daysOfWeek?.length ? daysOfWeek : undefined,
        });
    };

    const isSubmitDisabled = !title.trim() || !schedule.trim() || !details.trim() || isAiLoading;

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xl font-bold text-center text-amber-400 mb-4">{isEditing ? t('editPlan') : t('addUserPlan')}</h3>
            
            {!isEditing && (
                <div className="space-y-2 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                    <label htmlFor="ai-prompt" className="block text-sm font-medium text-purple-400">{t('aiAssist')}</label>
                    <p className="text-xs text-slate-400">{t('aiAssistDescription')}</p>
                    <div className="flex items-center gap-2">
                        <input
                            id="ai-prompt"
                            type="text"
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-purple-500 placeholder-slate-500"
                            placeholder={t('aiAssistPlaceholder')}
                            disabled={isAiLoading}
                        />
                        <button
                            type="button"
                            onClick={handleGenerateWithAi}
                            disabled={!aiPrompt.trim() || isAiLoading}
                            className="p-2 bg-purple-600 text-white rounded-lg transition-colors hover:bg-purple-700 disabled:bg-slate-600 disabled:cursor-not-allowed flex-shrink-0"
                            aria-label={t('generateWithAI')}
                        >
                            {isAiLoading ? <LoadingIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                        </button>
                    </div>
                    {aiError && <p className="text-red-400 text-xs mt-1 text-center">{aiError}</p>}
                    
                    <div className="relative my-3">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-slate-600" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-slate-700/50 px-2 text-sm text-slate-400">{t('orManualInput')}</span>
                        </div>
                    </div>
                </div>
            )}

            <div>
                <label htmlFor="user-title" className="block text-sm font-medium text-slate-300 mb-1">{t('formTitle')}</label>
                <input type="text" id="user-title" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" required autoFocus disabled={isAiLoading} />
            </div>
            <div>
                <label htmlFor="user-schedule" className="block text-sm font-medium text-slate-300 mb-1">{t('formSchedule')}</label>
                <input type="text" id="user-schedule" value={schedule} placeholder={t('formSchedulePlaceholder')} onChange={e => setSchedule(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" required disabled={isAiLoading}/>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="user-startTime" className="block text-sm font-medium text-slate-300 mb-1">{t('formStartTime')}</label>
                    <input type="time" id="user-startTime" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" disabled={isAiLoading}/>
                </div>
                 <div>
                    <label htmlFor="user-endTime" className="block text-sm font-medium text-slate-300 mb-1">{t('formEndTime')}</label>
                    <input type="time" id="user-endTime" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" disabled={isAiLoading}/>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">{t('formDays')}</label>
                <div className="flex flex-wrap gap-2 mt-1">
                    {ALL_DAYS && ALL_DAYS.map(day => (
                        <button type="button" key={day} onClick={() => handleDayChange(day)} disabled={isAiLoading}
                        className={`px-3 py-1 text-sm rounded-full border transition-colors disabled:opacity-50 ${daysOfWeek?.includes(day) ? 'bg-amber-500 border-amber-500 text-white font-semibold' : 'bg-slate-700 border-slate-600 hover:bg-slate-600 text-slate-300'}`}>
                            {t(`day_${day}`)}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label htmlFor="user-details" className="block text-sm font-medium text-slate-300 mb-1">{t('formDetails')}</label>
                <textarea id="user-details" value={details} onChange={e => setDetails(e.target.value)} rows={3} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" placeholder={t('formDetailsPlaceholder')} required disabled={isAiLoading}/>
            </div>
            <div>
                <label htmlFor="user-items" className="block text-sm font-medium text-slate-300 mb-1">{t('formItems')}</label>
                <textarea id="user-items" value={itemsNeeded} onChange={e => setItemsNeeded(e.target.value)} rows={2} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" disabled={isAiLoading}/>
            </div>
            <div>
                <label htmlFor="user-points" className="block text-sm font-medium text-slate-300 mb-1">{t('formKeyPoints')}</label>
                <textarea id="user-points" value={keyPoints} onChange={e => setKeyPoints(e.target.value)} rows={2} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-amber-500 disabled:opacity-50" disabled={isAiLoading}/>
            </div>

            <div className="mt-6 flex justify-end gap-4">
                 <button 
                    type="button" 
                    onClick={onClose}
                    className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    {t('cancel')}
                </button>
                <button 
                    type="submit" 
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 shadow-lg shadow-amber-900/50 disabled:bg-slate-700 disabled:cursor-not-allowed"
                    disabled={isSubmitDisabled}
                >
                    {isEditing ? t('saveChanges') : t('addUserPlan')}
                </button>
            </div>
        </form>
    );
};

export default UserPlanForm;