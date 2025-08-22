
import React, { useState, useEffect } from 'react';
import type { ProgramStep } from '../types';
import { XIcon, LoadingIcon, SparklesIcon, ArrowPathIcon } from './Icons';
import { adjustStep } from '../services/geminiService';
import PreviewCard from './PreviewCard';
import { useLanguage } from '../contexts/LanguageContext';

interface AdjustPlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    originalStep: ProgramStep;
    onApply: (newStepData: Omit<ProgramStep, 'id' | 'isCompleted' | 'source'>) => void;
}

const AdjustPlanModal: React.FC<AdjustPlanModalProps> = ({
    isOpen,
    onClose,
    originalStep,
    onApply,
}) => {
    const { lang, t } = useLanguage();
    // Component-local state for the entire adjustment flow
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [suggestedStepData, setSuggestedStepData] = useState<Omit<ProgramStep, 'id' | 'isCompleted' | 'source'> | null>(null);
    const [request, setRequest] = useState('');

    // Reset local state when the modal is closed or the originalStep changes
    useEffect(() => {
        if (isOpen) {
            setRequest('');
            setSuggestedStepData(null);
            setError(null);
            setIsLoading(false);
        }
    }, [isOpen, originalStep]);

    const handleRequestAdjustment = async () => {
        if (!request.trim() || isLoading) return;
        
        setIsLoading(true);
        setError(null);
        setSuggestedStepData(null);

        try {
            const result = await adjustStep(originalStep, request, lang);
            setSuggestedStepData(result);
        } catch (e: any) {
            setError(e.message || t('errorAdjustPlan'));
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleRequestAdjustment();
    };

    const handleAccept = () => {
        if (suggestedStepData) {
            onApply(suggestedStepData);
        }
    };
    
    // Create a full ProgramStep object for rendering the preview
    const suggestedStepForPreview: ProgramStep | null = suggestedStepData ? {
        ...suggestedStepData,
        id: 'suggestion-preview',
        isCompleted: false,
        source: 'ai',
    } : null;


    if (!isOpen) return null;

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center text-center h-64">
                    <LoadingIcon className="h-12 w-12 animate-spin text-purple-400" />
                    <p className="mt-4 text-lg text-slate-300">{t('adjustLoading')}</p>
                </div>
            );
        }
        
        if (suggestedStepForPreview) {
            return (
                <div>
                    <h3 className="text-xl font-bold text-center text-purple-400 mb-4">{t('adjustSuggestionTitle')}</h3>
                    <p className="text-center text-slate-400 mb-6">{t('adjustSuggestionSubtitle')}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <PreviewCard step={originalStep} title={t('currentPlan')} titleColor="text-slate-300" />
                        <PreviewCard step={suggestedStepForPreview} title={t('newSuggestion')} titleColor="text-purple-300" />
                    </div>
                     <div className="mt-6 flex justify-end gap-4">
                        <button onClick={onClose} className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            {t('cancel')}
                        </button>
                        <button onClick={handleAccept} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2">
                             <ArrowPathIcon className="w-5 h-5"/>
                             {t('updateWithThis')}
                        </button>
                    </div>
                </div>
            );
        }

        return (
             <form onSubmit={handleSubmit} className="space-y-4">
                 <h3 className="text-xl font-bold text-center text-purple-400">{t('adjustPlanTitle')}</h3>
                 <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                    <p className="text-sm text-slate-400 mb-1">{t('currentTask')}</p>
                    <p className="font-semibold text-slate-200">{originalStep.title}</p>
                 </div>
                 <div>
                    <label htmlFor="adjust-request" className="block text-sm font-medium text-slate-300 mb-1">{t('adjustRequestLabel')}</label>
                    <textarea 
                        id="adjust-request"
                        value={request}
                        onChange={e => setRequest(e.target.value)}
                        rows={4}
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 focus:ring-2 focus:ring-purple-500 placeholder-slate-500"
                        placeholder={t('adjustRequestPlaceholder')}
                        required
                        autoFocus
                    />
                 </div>
                 {error && <p className="text-red-400 text-sm text-center mt-2">{error}</p>}
                 <div className="mt-6 flex justify-end gap-4">
                    <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        {t('cancel')}
                    </button>
                    <button type="submit" disabled={!request.trim() || isLoading} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2 disabled:bg-slate-700 disabled:cursor-not-allowed">
                        <SparklesIcon className="w-5 h-5" />
                        {t('requestAdjustment')}
                    </button>
                 </div>
             </form>
        );
    };

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-4xl relative max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-3 right-3 text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors"
                    aria-label={t('close')}
                >
                    <XIcon className="h-6 w-6" />
                </button>
                {renderContent()}
            </div>
        </div>
    );
};

export default AdjustPlanModal;