
import React from 'react';
import type { PublicRoadmap } from '../types';
import ProgramCard from './ProgramCard';
import { ChevronLeftIcon, DownloadIcon } from './Icons';
import { findLevelInfo } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';

interface PublicPlanViewerProps {
    publicRoadmap: PublicRoadmap;
    onBack: () => void;
    onImport: (roadmap: PublicRoadmap) => void;
}

const PublicPlanViewer: React.FC<PublicPlanViewerProps> = ({ publicRoadmap, onBack, onImport }) => {
    const { t } = useLanguage();
    
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors bg-slate-700 py-2 px-4 rounded-lg"
                >
                    <ChevronLeftIcon className="w-5 h-5" />
                    <span>{t('backToGallery')}</span>
                </button>
                 <button
                    onClick={() => onImport(publicRoadmap)}
                    className="flex items-center gap-2 text-sm bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-cyan-900/50"
                >
                    <DownloadIcon className="w-5 h-5" />
                    <span>{t('importPlan')}</span>
                </button>
            </div>
            
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                <p className="text-base font-semibold text-cyan-400">{publicRoadmap.userGoal.topic}</p>
                <h2 className="text-2xl font-bold text-slate-100 mt-1">{publicRoadmap.userGoal.futureGoal}</h2>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-slate-400">{t('currentSituation')}:</p>
                        <p className="text-slate-200">{publicRoadmap.userGoal.currentSituation}</p>
                    </div>
                    <div className="text-slate-400">
                        <p>{t('publishedDate')}: <span className="text-slate-200">{new Date(publicRoadmap.publishedAt).toLocaleDateString()}</span></p>
                        <p>{t('kudos')}: <span className="text-slate-200">{publicRoadmap.kudos.toLocaleString()}</span></p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                {publicRoadmap.roadmap.levels.map(level => {
                     const levelInfo = findLevelInfo(level.levelName);
                    return (
                        <div key={level.levelName} className={`${levelInfo.bgColor} border border-slate-700 rounded-lg`}>
                            <div className="p-4">
                                 <h3 className={`text-xl font-bold ${levelInfo.color}`}>{level.levelName}</h3>
                                 <p className="text-slate-400 text-sm mt-1">{level.levelDescription}</p>
                            </div>
                            <div className="p-4 border-t border-slate-700 space-y-4">
                                {level.steps.map(step => (
                                    <ProgramCard key={step.id} step={step} isReadOnly={true} />
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="mt-8 flex justify-end">
                 <button
                    onClick={() => onImport(publicRoadmap)}
                    className="flex items-center gap-2 text-base bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-cyan-900/50"
                >
                    <DownloadIcon className="w-5 h-5" />
                    <span>{t('importPlan')}</span>
                </button>
            </div>
        </div>
    );
};

export default PublicPlanViewer;