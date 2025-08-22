
import React, { useMemo } from 'react';
import type { Roadmap, ProgramStep, LevelData, UserGoal, DayOfWeek } from '../types';
import { findLevelInfo } from '../constants';
import { ChevronDownIcon, LoadingIcon, PlusIcon, UsersIcon } from './Icons';
import ProgramCard from './ProgramCard';
import GoalInput from './GoalInput';
import DailyTimeline from './DailyTimeline';
import ProgressChart from './ProgressChart';
import AdPlaceholder from './AdPlaceholder';
import { useLanguage } from '../contexts/LanguageContext';

interface RoadmapDisplayProps {
    roadmap: Roadmap | null;
    userPlans: ProgramStep[];
    isLoading: boolean;
    error: string | null;
    onToggleStep: (stepId: string) => void;
    onAddUserPlanClick: () => void;
    onEditUserPlan: (plan: ProgramStep) => void;
    onDeleteUserPlan: (stepId: string) => void;
    onGoalSubmit: (goal: UserGoal) => void;
    userGoal: UserGoal | null;
    onAskAI: (step: ProgramStep) => void;
    onAdjustStep: (step: ProgramStep) => void;
    totalXp: number;
    onPublish: () => void;
    isLoggedIn: boolean;
}

const DAY_MAP: Record<DayOfWeek, number> = { 'sun': 0, 'mon': 1, 'tue': 2, 'wed': 3, 'thu': 4, 'fri': 5, 'sat': 6 };
const timeToMinutes = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return 0;
    return hours * 60 + minutes;
};


const LevelAccordion: React.FC<{ level: LevelData; onToggleStep: (id: string) => void; onAskAI: (step: ProgramStep) => void; onAdjustStep: (step: ProgramStep) => void; isInitiallyOpen: boolean }> = ({ level, onToggleStep, onAskAI, onAdjustStep, isInitiallyOpen }) => {
    const [isOpen, setIsOpen] = React.useState(isInitiallyOpen);
    
    const levelInfo = findLevelInfo(level.levelName);
    
    return (
        <div className={`${levelInfo.bgColor} border border-slate-700 rounded-lg overflow-hidden`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-4 flex justify-between items-center text-left hover:bg-slate-700/50 transition-colors"
            >
                <div>
                    <h3 className={`text-xl font-bold ${levelInfo.color}`}>{level.levelName}</h3>
                    <p className="text-slate-400 text-sm mt-1">{level.levelDescription}</p>
                </div>
                <ChevronDownIcon className={`w-6 h-6 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="p-4 border-t border-slate-700">
                    <div className="space-y-4">
                        {level.steps.map(step => (
                            <ProgramCard key={step.id} step={step} onToggleComplete={onToggleStep} onAskAI={onAskAI} onAdjust={onAdjustStep} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const RoadmapDisplay: React.FC<RoadmapDisplayProps> = ({
    roadmap,
    userPlans,
    isLoading,
    error,
    onToggleStep,
    onAddUserPlanClick,
    onEditUserPlan,
    onDeleteUserPlan,
    onGoalSubmit,
    userGoal,
    onAskAI,
    onAdjustStep,
    totalXp,
    onPublish,
    isLoggedIn,
}) => {
    const { t } = useLanguage();
    
    const scheduledStepsByDay = useMemo(() => {
        const aiSteps = roadmap ? roadmap.levels.flatMap(level => level.steps) : [];
        const allSteps = [...aiSteps, ...userPlans];
        
        const scheduleMap: Record<number, ProgramStep[]> = { 0:[], 1:[], 2:[], 3:[], 4:[], 5:[], 6:[] };

        for (const step of allSteps) {
            if (step.daysOfWeek && Array.isArray(step.daysOfWeek) && step.startTime && step.endTime) {
                for (const day of step.daysOfWeek) {
                    const dayIndex = DAY_MAP[day];
                    if (dayIndex !== undefined) {
                        scheduleMap[dayIndex].push(step);
                    }
                }
            }
        }
        
        for (const dayIndex in scheduleMap) {
            if (scheduleMap.hasOwnProperty(dayIndex)) {
                scheduleMap[dayIndex as unknown as number].sort((a,b) => timeToMinutes(a.startTime!) - timeToMinutes(b.startTime!));
            }
        }

        return scheduleMap;
    }, [roadmap, userPlans]);

    const showSidebarContent = roadmap || userPlans.length > 0;

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {!roadmap && !isLoading && (
                        <div>
                            <GoalInput onSubmit={onGoalSubmit} />
                            <div className="mt-8">
                                <AdPlaceholder />
                            </div>
                        </div>
                    )}

                    {isLoading && (
                        <div className="flex flex-col items-center justify-center text-center h-full min-h-[400px] bg-slate-800 rounded-xl p-6">
                            <LoadingIcon className="h-16 w-16 animate-spin text-cyan-400" />
                            <p className="mt-4 text-lg text-slate-300">{t('loadingAiPlan')}</p>
                            <p className="text-sm text-slate-400">{t('loadingAiPlanSubtext')}</p>
                        </div>
                    )}
                    
                    {error && !isLoading && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative" role="alert">
                            <strong className="font-bold">{t('error')}: </strong>
                            <span className="block sm:inline">{error}</span>
                            <p className="mt-2 text-sm text-slate-400">{t('errorGeneratePlanSuggestion')}</p>
                        </div>
                    )}

                    {roadmap?.levels.map((level, index) => (
                        <LevelAccordion 
                            key={level.levelName} 
                            level={level} 
                            onToggleStep={onToggleStep}
                            onAskAI={onAskAI}
                            onAdjustStep={onAdjustStep}
                            isInitiallyOpen={index === 0 || roadmap.levels.every(l => l.steps.every(s => s.isCompleted))}
                        />
                    ))}
                </div>
                
                <aside className="space-y-6 lg:sticky lg:top-6 self-start">
                    {showSidebarContent && (
                       <AdPlaceholder />
                    )}

                    {showSidebarContent && (
                        <ProgressChart totalXp={totalXp} />
                    )}
                    
                    {showSidebarContent && (
                        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-lg">
                           <h3 className="text-xl font-bold text-slate-100 mb-4">{t('controls')}</h3>
                           <div className="space-y-3">
                               <button
                                   onClick={onPublish}
                                   disabled={!roadmap}
                                   title={!roadmap ? t('tooltipNoPlanToPublish') : t('tooltipPublishPlan')}
                                   className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-teal-600 text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm disabled:bg-slate-700/50 disabled:cursor-not-allowed disabled:hover:bg-slate-700/50"
                               >
                                   <UsersIcon className="h-5 w-5" />
                                   <span>{t('publishPlan')}</span>
                               </button>
                           </div>
                       </div>
                    )}

                    {showSidebarContent && (
                        <DailyTimeline scheduledStepsByDay={scheduledStepsByDay} />
                    )}
                    
                    <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-amber-400">{t('myPlans')}</h3>
                        </div>
                        <div className="space-y-4 max-h-[20rem] overflow-y-auto pr-2">
                        {userPlans.length > 0 ? (
                            userPlans.map(step => (
                                    <ProgramCard 
                                        key={step.id} 
                                        step={step} 
                                        onToggleComplete={onToggleStep} 
                                        onDelete={onDeleteUserPlan} 
                                        onEdit={onEditUserPlan}
                                        onAskAI={onAskAI}
                                    />
                            ))
                            ) : (
                                <p className="text-slate-400 text-sm">{t('noUserPlans')}</p>
                            )}
                        </div>
                         <button
                            onClick={onAddUserPlanClick}
                            className="w-full mt-4 flex items-center justify-center gap-2 bg-slate-700 hover:bg-amber-600 text-white font-bold py-2 px-3 rounded-lg transition-colors duration-200 text-sm"
                        >
                            <PlusIcon className="h-5 w-5" />
                            <span>{t('addUserPlan')}</span>
                        </button>
                    </div>
                </aside>
            </div>
        </>
    );
};

export default RoadmapDisplay;