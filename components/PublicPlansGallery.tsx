
import React from 'react';
import type { PublicRoadmapMetadata } from '../types';
import { HeartIcon, UsersIcon, TrashIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface PublicPlansGalleryProps {
    roadmaps: PublicRoadmapMetadata[];
    onSelect: (id: string) => void;
    onKudo: (id: string) => void;
    kudoedPlans: string[];
    onDelete: (id: string) => void;
    currentUserId: string | null;
}

const PublicPlansGallery: React.FC<PublicPlansGalleryProps> = ({ roadmaps, onSelect, onKudo, kudoedPlans, onDelete, currentUserId }) => {
    const { t } = useLanguage();

    if (roadmaps.length === 0) {
        return (
            <div className="text-center py-16 px-4 bg-slate-800 rounded-lg border border-dashed border-slate-700">
                <UsersIcon className="mx-auto h-16 w-16 text-slate-600" />
                <h3 className="mt-4 text-xl font-bold text-slate-300">{t('noPublicPlansTitle')}</h3>
                <p className="mt-2 text-slate-400">{t('noPublicPlansSubtitle')}</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-slate-100">{t('communityPlansTitle')}</h2>
                <p className="mt-2 text-slate-400">{t('communityPlansSubtitle')}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roadmaps.map(meta => (
                    <div key={meta.id} className="bg-slate-800 border border-slate-700 rounded-lg p-5 flex flex-col hover:border-cyan-500/50 transition-colors duration-300 shadow-lg">
                        <div className="flex-grow">
                             <p className="text-sm font-semibold text-cyan-400">{meta.userGoal.topic}</p>
                             <h3 className="text-lg font-bold text-slate-100 mt-1 line-clamp-2" title={meta.userGoal.futureGoal}>{meta.userGoal.futureGoal}</h3>
                             <p className="text-xs text-slate-500 mt-2">{t('publishedDate')}: {new Date(meta.publishedAt).toLocaleDateString()}</p>
                             <div className="mt-3 text-sm text-slate-400 flex items-center gap-4">
                                <span>{meta.levelCount} {t('levels')}</span>
                                <span>{meta.stepCount} {t('steps')}</span>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => onKudo(meta.id)}
                                    disabled={kudoedPlans.includes(meta.id)}
                                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-pink-400 transition-colors disabled:text-pink-500 disabled:cursor-not-allowed"
                                >
                                    <HeartIcon className={`w-5 h-5 ${kudoedPlans.includes(meta.id) ? 'fill-current' : ''}`} />
                                    <span className="font-semibold">{meta.kudos.toLocaleString()}</span>
                                </button>
                                {currentUserId === meta.publisherId && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(meta.id);
                                        }}
                                        className="text-slate-500 hover:text-red-500 transition-colors p-1 rounded-full"
                                        title={t('deleteThisPlan')}
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                             <button
                                onClick={() => onSelect(meta.id)}
                                className="bg-slate-700 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"
                            >
                                {t('viewDetails')}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PublicPlansGallery;
