
import React, { useState } from 'react';
import type { UserGoal } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface GoalInputProps {
    onSubmit: (goal: UserGoal) => void;
}

const GoalInput: React.FC<GoalInputProps> = ({ onSubmit }) => {
    const { t } = useLanguage();
    const [step, setStep] = useState(1);
    const [topic, setTopic] = useState('');
    const [currentSituation, setCurrentSituation] = useState('');
    const [futureGoal, setFutureGoal] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (topic.trim() && currentSituation.trim() && futureGoal.trim()) {
            onSubmit({ topic, currentSituation, futureGoal });
        }
    };
    
    const PRESET_TOPICS = [t('study'), t('sports'), t('work'), t('hobby')];

    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div>
                        <h2 className="text-xl font-bold text-center text-slate-100 mb-2">{t('goalInputSetGoalTitle')}</h2>
                        <p className="text-center text-slate-400 mb-6">{t('goalInputSetGoalSubtitle')}</p>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            {PRESET_TOPICS.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => { setTopic(cat); nextStep(); }}
                                    className="p-4 bg-slate-700 hover:bg-cyan-600 rounded-lg text-slate-200 font-semibold transition-colors duration-200"
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                <div className="w-full border-t border-slate-600" />
                            </div>
                            <div className="relative flex justify-center">
                                <span className="bg-slate-800 px-2 text-sm text-slate-400">{t('or')}</span>
                            </div>
                        </div>
                        <label htmlFor="custom-topic" className="sr-only">{t('specificGoal')}</label>
                        <input
                            id="custom-topic"
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-cyan-500 placeholder-slate-500"
                            placeholder={t('goalInputCustomPlaceholder')}
                        />
                        <button
                            onClick={nextStep}
                            disabled={!topic.trim()}
                            className="mt-4 w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 rounded-lg transition-colors duration-200 disabled:bg-slate-700 disabled:cursor-not-allowed"
                        >
                            {t('next')}
                        </button>
                    </div>
                );
            case 2:
                return (
                    <div>
                        <h2 className="text-xl font-bold text-center text-slate-100 mb-2">{t('goalInputCurrentSituationTitle')}</h2>
                        <p className="text-center text-slate-400 mb-6">{t('topic')}: <span className="font-semibold text-cyan-400">{topic}</span></p>
                        <label htmlFor="currentSituation" className="sr-only">{t('yourCurrentSituation')}</label>
                        <textarea
                            id="currentSituation"
                            rows={5}
                            value={currentSituation}
                            onChange={(e) => setCurrentSituation(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-cyan-500 placeholder-slate-500"
                            placeholder={t('goalInputCurrentSituationPlaceholder')}
                            required
                            autoFocus
                        />
                        <div className="mt-4 flex gap-4">
                            <button onClick={prevStep} className="w-1/3 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition-colors">
                                {t('back')}
                            </button>
                            <button
                                onClick={nextStep}
                                disabled={!currentSituation.trim()}
                                className="w-2/3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 rounded-lg transition-colors disabled:bg-slate-700"
                            >
                                {t('next')}
                            </button>
                        </div>
                    </div>
                );
            case 3:
                return (
                    <form onSubmit={handleSubmit}>
                        <h2 className="text-xl font-bold text-center text-slate-100 mb-2">{t('goalInputFutureGoalTitle')}</h2>
                        <p className="text-center text-slate-400 mb-6">{t('topic')}: <span className="font-semibold text-cyan-400">{topic}</span></p>
                        <label htmlFor="futureGoal" className="sr-only">{t('yourFutureGoal')}</label>
                        <textarea
                            id="futureGoal"
                            rows={5}
                            value={futureGoal}
                            onChange={(e) => setFutureGoal(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-cyan-500 placeholder-slate-500"
                            placeholder={t('goalInputFutureGoalPlaceholder')}
                            required
                            autoFocus
                        />
                        <div className="mt-4 flex gap-4">
                            <button type="button" onClick={prevStep} className="w-1/3 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition-colors">
                                {t('back')}
                            </button>
                            <button
                                type="submit"
                                disabled={!futureGoal.trim()}
                                className="w-2/3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-cyan-900/50 disabled:bg-slate-700"
                            >
                                {t('generateProgram')}
                            </button>
                        </div>
                    </form>
                );
            default:
                return null;
        }
    };

    return (
        <div className="max-w-md mx-auto bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700">
            <div className="relative pt-1 mb-8">
                <div className="overflow-hidden h-2 text-xs flex rounded bg-slate-700">
                    <div style={{ width: `${(step / 3) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-cyan-500 transition-all duration-500 ease-in-out"></div>
                </div>
            </div>
            {renderStep()}
        </div>
    );
};

export default GoalInput;
