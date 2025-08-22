
import React from 'react';
import { LogoIcon, SparklesIcon, TrophyIcon, CalendarIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface WelcomeProps {
    onStart: () => void;
}

const Feature: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-slate-700 flex items-center justify-center">
            {icon}
        </div>
        <div>
            <h3 className="text-lg font-bold text-slate-100">{title}</h3>
            <p className="text-slate-400 mt-1">{children}</p>
        </div>
    </div>
);


const Welcome: React.FC<WelcomeProps> = ({ onStart }) => {
    const { t } = useLanguage();

    return (
        <div className="flex flex-col items-center justify-center text-center py-12 px-4">
            <div className="max-w-3xl mx-auto">
                <LogoIcon className="h-20 w-20 text-cyan-400 mx-auto mb-4" />
                <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-100 tracking-tight">
                    {t('welcomeTitle')}
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-300">
                    {t('welcomeSubtitle')}
                </p>

                <div className="mt-12 text-left grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Feature icon={<SparklesIcon className="w-7 h-7 text-cyan-400" />} title={t('featureAITitle')}>
                        {t('featureAIDescription')}
                    </Feature>
                    <Feature icon={<TrophyIcon className="w-7 h-7 text-amber-400" />} title={t('featureGamificationTitle')}>
                        {t('featureGamificationDescription')}
                    </Feature>
                    <Feature icon={<CalendarIcon className="w-7 h-7 text-lime-400" />} title={t('featureVisualizationTitle')}>
                        {t('featureVisualizationDescription')}
                    </Feature>
                </div>

                <div className="mt-12">
                    <button
                        onClick={onStart}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-4 px-8 rounded-full text-xl transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-900/50"
                    >
                        {t('welcomeStartButton')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Welcome;
