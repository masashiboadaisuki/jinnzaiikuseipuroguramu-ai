import React, { useState, useMemo, useCallback, useEffect } from 'react';
import type { Roadmap, UserGoal, ProgramStep, BilingualData, ChatMessage, PublicRoadmapMetadata, PublicRoadmap, UserSession, LanguageSpecificData } from './types';
import { generateRoadmap, askAICoachStream, translateGoalToEnglish, translateRoadmapToEnglish, translateUserPlansToEnglish } from './services/geminiService';
import * as authService from './services/authService';
import RoadmapDisplay from './components/RoadmapDisplay';
import Auth from './components/Auth';
import { LogoIcon, UserCircleIcon, LogoutIcon, XIcon, ArrowPathIcon, UsersIcon, LoadingIcon } from './components/Icons';
import ContactForm from './components/ContactForm';
import UserPlanForm from './components/UserPlanForm';
import ChatModal from './components/ChatModal';
import AdjustPlanModal from './components/AdjustPlanModal';
import PublicPlansGallery from './components/PublicPlansGallery';
import PublicPlanViewer from './components/PublicPlanViewer';
import { XP_PER_STEP } from './constants';
import Footer from './components/Footer';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import AboutModal from './components/AboutModal';
import Welcome from './components/Welcome';
import { useLanguage } from './contexts/LanguageContext';
import LanguageSwitcher from './components/LanguageSwitcher';

const initialBilingualData: BilingualData = {
    ja: { roadmap: null, userPlans: [], userGoal: null },
    en: { roadmap: null, userPlans: [], userGoal: null },
};

const App: React.FC = () => {
    // --- App State ---
    const { lang, t } = useLanguage();
    const [allData, setAllData] = useState<BilingualData>(initialBilingualData);
    const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isTranslating, setIsTranslating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
    
    // --- Modals State ---
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isContactModalOpen, setIsContactModalOpen] = useState(false);
    const [isPlanFormOpen, setIsPlanFormOpen] = useState(false);
    const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
    const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
    
    // --- Component-specific State ---
    const [planToEdit, setPlanToEdit] = useState<ProgramStep | null>(null);
    const [isChatModalOpen, setIsChatModalOpen] = useState(false);
    const [chatContextStep, setChatContextStep] = useState<ProgramStep | null>(null);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
    const [stepToAdjust, setStepToAdjust] = useState<ProgramStep | null>(null);

    // --- Community Gallery State ---
    const [view, setView] = useState<'welcome' | 'main' | 'gallery'>('welcome');
    const [publicRoadmaps, setPublicRoadmaps] = useState<PublicRoadmapMetadata[]>([]);
    const [selectedPublicRoadmap, setSelectedPublicRoadmap] = useState<PublicRoadmap | null>(null);
    const [isLoadingPublic, setIsLoadingPublic] = useState(false);
    const [kudoedPlans, setKudoedPlans] = useState<string[]>([]);
    
    const displayedData = allData[lang];
    const { roadmap, userPlans, userGoal } = displayedData;

    // Initial data load
    useEffect(() => {
        const userSession = authService.getCurrentUser();
        let initialData: BilingualData;
        let hasJaData = false;

        if (userSession) {
            initialData = authService.getUserData(userSession.userId);
            setCurrentUser(userSession);
        } else {
            initialData = authService.getGuestData();
        }
        setAllData(initialData);

        const jaData = initialData.ja;
        if(jaData.roadmap || (jaData.userPlans && jaData.userPlans.length > 0) || jaData.userGoal) {
            hasJaData = true;
        }

        setView(hasJaData ? 'main' : 'welcome');
        
        const savedKudos = localStorage.getItem('success_path_kudos');
        if (savedKudos) {
            setKudoedPlans(JSON.parse(savedKudos));
        }
    }, []);

    // Automatic translation logic
    useEffect(() => {
        const jaData = allData.ja;
        const enData = allData.en;

        const needsTranslation = lang === 'en' && jaData.roadmap && !enData.roadmap;

        if (needsTranslation) {
            const translateAll = async () => {
                setIsTranslating(true);
                setError(null);
                try {
                    const [translatedGoal, translatedRoadmap, translatedPlans] = await Promise.all([
                        jaData.userGoal ? translateGoalToEnglish(jaData.userGoal) : Promise.resolve(null),
                        jaData.roadmap ? translateRoadmapToEnglish(jaData.roadmap) : Promise.resolve(null),
                        jaData.userPlans.length > 0 ? translateUserPlansToEnglish(jaData.userPlans) : Promise.resolve([])
                    ]);

                    setAllData(prev => ({
                        ...prev,
                        en: {
                            userGoal: translatedGoal,
                            roadmap: translatedRoadmap,
                            userPlans: translatedPlans,
                        }
                    }));
                } catch (e: any) {
                    setError(e.message || t('errorTranslation'));
                } finally {
                    setIsTranslating(false);
                }
            };
            translateAll();
        }
    }, [lang, allData, t]);


    // Data persistence
    useEffect(() => {
        const timerId = setTimeout(() => {
            if (currentUser) {
                authService.saveUserData(currentUser.userId, allData);
            } else {
                 if (allData.ja.roadmap || allData.ja.userPlans.length > 0 || allData.ja.userGoal) {
                    authService.saveGuestData(allData);
                }
            }
        }, 200);
        return () => clearTimeout(timerId);
    }, [allData, currentUser]);

    useEffect(() => {
        const isAnyModalOpen = isAuthModalOpen || isContactModalOpen || isPlanFormOpen || isChatModalOpen || isAdjustModalOpen || isResetConfirmOpen || isPrivacyModalOpen || isAboutModalOpen;
        document.body.classList.toggle('modal-open', isAnyModalOpen);
        return () => { document.body.classList.remove('modal-open'); };
    }, [isAuthModalOpen, isContactModalOpen, isPlanFormOpen, isChatModalOpen, isAdjustModalOpen, isResetConfirmOpen, isPrivacyModalOpen, isAboutModalOpen]);

    // --- Data Mutation Handlers (always modify JA data and reset EN data) ---

    const handleLoginSuccess = (userSession: UserSession, clearGuest = true) => {
        const userData = authService.getUserData(userSession.userId);
        const guestData = authService.getGuestData();

        // If user has no data but guest has data, ask to merge.
        const userHasData = userData.ja.roadmap || userData.ja.userPlans.length > 0;
        const guestHasData = guestData.ja.roadmap || guestData.ja.userPlans.length > 0;

        if (guestHasData && !userHasData) {
             setAllData(guestData);
        } else {
             setAllData(userData);
        }
        
        if (clearGuest) authService.clearGuestData();

        setCurrentUser(userSession);
        setError(null);
        setView('main');
    };
    
    const handleLoginSuccessAndCloseModal = (userSession: UserSession) => {
        handleLoginSuccess(userSession);
        setIsAuthModalOpen(false);
    };

    const handleLogout = () => {
        authService.logout();
        setCurrentUser(null);
        setAllData(authService.getGuestData());
        setView('main');
    };

    const handleGoalSubmit = useCallback(async (newGoal: UserGoal) => {
        setIsLoading(true);
        setError(null);
        
        try {
            // Always generate in Japanese as the source of truth
            const generatedRoadmap = await generateRoadmap(newGoal, 'ja');
            const roadmapWithState: Roadmap = {
                levels: generatedRoadmap.levels.map(level => ({
                    ...level,
                    steps: level.steps.map((step) => ({ ...step, id: crypto.randomUUID(), isCompleted: false, source: 'ai' }))
                }))
            };
            
            setAllData({
                ja: { userGoal: newGoal, roadmap: roadmapWithState, userPlans: [] },
                en: { roadmap: null, userPlans: [], userGoal: null } // Reset English data
            });

        } catch (e: any) {
            setError(e.message || t('errorUnknown'));
        } finally {
            setIsLoading(false);
        }
    }, [t]);

    const updateStateAndResetEn = (updater: (currentJaData: LanguageSpecificData) => LanguageSpecificData) => {
        setAllData(prev => ({
            ja: updater(prev.ja),
            en: { roadmap: null, userPlans: [], userGoal: null }
        }));
    };

    const toggleStepCompletion = useCallback((stepId: string) => {
        const updateCompletion = (steps: ProgramStep[]) => steps.map(step => step.id === stepId ? { ...step, isCompleted: !step.isCompleted } : step);

        setAllData(prev => {
            const updateLanguageData = (data: LanguageSpecificData) => ({
                ...data,
                roadmap: data.roadmap ? { ...data.roadmap, levels: data.roadmap.levels.map(l => ({ ...l, steps: updateCompletion(l.steps) })) } : null,
                userPlans: updateCompletion(data.userPlans)
            });

            return {
                ja: updateLanguageData(prev.ja),
                en: prev.en.roadmap ? updateLanguageData(prev.en) : prev.en // only update EN if it exists
            };
        });
    }, []);
    
    const handleAddOrUpdateUserPlan = (planData: Omit<ProgramStep, 'id' | 'isCompleted' | 'source'>) => {
        updateStateAndResetEn(jaData => {
            let newPlans: ProgramStep[];
            if (planToEdit) {
                newPlans = jaData.userPlans.map(p => (p.id === planToEdit.id ? { ...planToEdit, ...planData } : p));
            } else {
                newPlans = [...jaData.userPlans, { ...planData, id: crypto.randomUUID(), isCompleted: false, source: 'human' }];
            }
            return { ...jaData, userPlans: newPlans };
        });
        setIsPlanFormOpen(false);
        setPlanToEdit(null);
    };
    
    const handleOpenAddForm = () => { setPlanToEdit(null); setIsPlanFormOpen(true); };
    const handleOpenEditForm = (plan: ProgramStep) => { setPlanToEdit(plan); setIsPlanFormOpen(true); };
    
    const handleDeleteUserPlan = useCallback((stepId: string) => {
        updateStateAndResetEn(jaData => ({
            ...jaData,
            userPlans: jaData.userPlans.filter(plan => plan.id !== stepId)
        }));
    }, []);
    
    const executeReset = useCallback(() => {
        setAllData(initialBilingualData);
        setIsLoading(false);
        setError(null);
        if (!authService.getCurrentUser()) authService.clearGuestData();
        setIsResetConfirmOpen(false);
        setView('welcome');
    }, []);

    const handleApplyAdjustment = (newStepData: Omit<ProgramStep, 'id' | 'isCompleted' | 'source'>) => {
        if (!stepToAdjust) return;
        const stepIdToUpdate = stepToAdjust.id;
        
        updateStateAndResetEn(jaData => {
            if (!jaData.roadmap) return jaData;
            const newRoadmap: Roadmap = {
                ...jaData.roadmap,
                levels: jaData.roadmap.levels.map(level => ({
                    ...level,
                    steps: level.steps.map(step => step.id === stepIdToUpdate
                        ? { ...step, ...newStepData, source: 'ai' } // keep original id, isCompleted
                        : step)
                }))
            };
            return { ...jaData, roadmap: newRoadmap };
        });

        setIsAdjustModalOpen(false);
        setStepToAdjust(null);
    };

    const handleOpenChat = (step: ProgramStep) => {
        setChatContextStep(step);
        const initialMessage = t('chatInitialMessage').replace('{title}', step.title);
        setChatHistory([{ role: 'model', content: initialMessage }]);
        setIsChatModalOpen(true);
    };

    const handleSendChatMessage = async (message: string) => {
        if (!chatContextStep || isChatLoading) return;
        const newUserMessage: ChatMessage = { role: 'user', content: message };
        const historyForAI = [...chatHistory, newUserMessage];
        setChatHistory(prev => [...prev, newUserMessage, { role: 'model', content: '' }]);
        setIsChatLoading(true);
        try {
            const stream = askAICoachStream(chatContextStep, historyForAI, lang);
            let fullResponse = '';
            for await (const chunk of stream) {
                fullResponse += chunk;
                setChatHistory(prev => {
                    const newHistory = [...prev];
                    if (newHistory.length > 0 && newHistory[newHistory.length - 1].role === 'model') {
                        newHistory[newHistory.length - 1].content = fullResponse;
                    }
                    return newHistory;
                });
            }
        } catch (e: any) {
            setChatHistory(prev => {
                const newHistory = [...prev];
                if (newHistory.length > 0 && newHistory[newHistory.length - 1].role === 'model') {
                    newHistory[newHistory.length - 1].content = t('errorAICoach');
                }
                return newHistory;
            });
        } finally {
            setIsChatLoading(false);
        }
    };
    
    const handleOpenAdjustModal = (step: ProgramStep) => { setStepToAdjust(step); setIsAdjustModalOpen(true); };
    
    const handlePublishRoadmap = useCallback(() => {
        if (!allData.ja.roadmap || !allData.ja.userGoal) { alert(t('alertNoRoadmapToPublish')); return; }
        if (!currentUser) { alert(t('alertLoginToPublish')); setIsAuthModalOpen(true); return; }
        try {
            authService.publishRoadmap(allData.ja.roadmap, allData.ja.userGoal, currentUser.userId);
            alert(t('alertPublishSuccess'));
            if(view === 'gallery') { setPublicRoadmaps(authService.getPublicRoadmapsMetadata()); }
        } catch (e: any) { setError(e.message || t('errorPublish')); }
    }, [allData.ja, view, currentUser, t]);

    const handleDeletePublicRoadmap = useCallback((id: string) => { /* ... */ }, [currentUser, t]);
    const handleSelectPublicRoadmap = (id: string) => { /* ... */ };
    const handleBackToGallery = () => setSelectedPublicRoadmap(null);
    const handleKudo = (id: string) => { /* ... */ };
    const handleImportRoadmap = (publicRoadmap: PublicRoadmap) => {
        if (!window.confirm(t('confirmImportPlan'))) return;
        const roadmapWithNewState: Roadmap = { ...publicRoadmap.roadmap, levels: publicRoadmap.roadmap.levels.map(level => ({ ...level, steps: level.steps.map(step => ({ ...step, id: crypto.randomUUID(), isCompleted: false, source: 'ai' })) })) };
        
        setAllData({
            ja: { userGoal: publicRoadmap.userGoal, roadmap: roadmapWithNewState, userPlans: [] },
            en: { roadmap: null, userPlans: [], userGoal: null }
        });

        setView('main');
        alert(t('alertImportSuccess'));
    };
    
    const totalXp = useMemo(() => {
        const jaData = allData.ja;
        const completedAiSteps = jaData.roadmap?.levels.flatMap(l => l.steps).filter(s => s.isCompleted).length || 0;
        const completedUserSteps = jaData.userPlans.filter(p => p.isCompleted).length;
        return (completedAiSteps + completedUserSteps) * XP_PER_STEP;
    }, [allData.ja]);

    return (
        <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-6 lg:p-8 flex flex-col">
            {/* Modals */}
            {isAuthModalOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4" onClick={() => setIsAuthModalOpen(false)}><div className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-md relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}><button onClick={() => setIsAuthModalOpen(false)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors" aria-label={t('close')}><XIcon className="h-6 w-6" /></button><Auth onLoginSuccess={handleLoginSuccessAndCloseModal} /></div></div>}
            {isContactModalOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4" onClick={() => setIsContactModalOpen(false)}><div className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-lg relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}><button onClick={() => setIsContactModalOpen(false)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors" aria-label={t('close')}><XIcon className="h-6 w-6" /></button><ContactForm onClose={() => setIsContactModalOpen(false)} /></div></div>}
            {isPlanFormOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4" onClick={() => setIsPlanFormOpen(false)}><div className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-lg relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}><button onClick={() => setIsPlanFormOpen(false)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors" aria-label={t('close')}><XIcon className="h-6 w-6" /></button><UserPlanForm onSave={handleAddOrUpdateUserPlan} onClose={() => setIsPlanFormOpen(false)} initialData={planToEdit}/></div></div>}
            {chatContextStep && <ChatModal isOpen={isChatModalOpen} onClose={() => setIsChatModalOpen(false)} step={chatContextStep} chatHistory={chatHistory} onSendMessage={handleSendChatMessage} isLoading={isChatLoading}/>}
            {stepToAdjust && <AdjustPlanModal isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} originalStep={stepToAdjust} onApply={handleApplyAdjustment}/>}
            {isResetConfirmOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsResetConfirmOpen(false)}><div className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-md relative" onClick={(e) => e.stopPropagation()}><button onClick={() => setIsResetConfirmOpen(false)} className="absolute top-3 right-3 text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors" aria-label={t('close')}><XIcon className="h-6 w-6" /></button><h3 className="text-xl font-bold text-center text-slate-100 mb-4">{t('resetConfirmTitle')}</h3><p className="text-center text-slate-300 mb-8">{t('resetConfirmMessage')}</p><div className="flex justify-end gap-4"><button onClick={() => setIsResetConfirmOpen(false)} className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">{t('cancel')}</button><button onClick={executeReset} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">{t('reset')}</button></div></div></div>}
            <PrivacyPolicyModal isOpen={isPrivacyModalOpen} onClose={() => setIsPrivacyModalOpen(false)} />
            <AboutModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} />
            {(isLoading || isTranslating) && <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center h-full"><LoadingIcon className="h-16 w-16 animate-spin text-cyan-400" /><p className="mt-4 text-lg text-slate-300">{isTranslating ? t('translatingPlan') : t('loadingAiPlan')}</p><p className="text-sm text-slate-400">{isTranslating ? t('translatingPlanSubtext') : t('loadingAiPlanSubtext')}</p></div>}
            
            <div className="flex-grow">
                <header className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="p-1"><LogoIcon className="h-10 w-10 text-cyan-400" /></div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-wider">{t('appName')}</h1>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                         <LanguageSwitcher />
                        <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5">
                            <button onClick={() => setView('main')} className={`px-3 py-1 text-sm rounded-md transition-colors ${view === 'main' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>{t('myPlan')}</button>
                            <button onClick={() => setView('gallery')} className={`flex items-center gap-2 px-3 py-1 text-sm rounded-md transition-colors ${view === 'gallery' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}><UsersIcon className="h-4 w-4" />{t('communityPlans')}</button>
                        </div>
                        {roadmap && view === 'main' && <button onClick={() => setIsResetConfirmOpen(true)} className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-cyan-600 text-white font-bold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-200 text-sm sm:text-base" aria-label={t('setNewGoal')}><ArrowPathIcon className="h-5 w-5" /><span className="hidden sm:block">{t('newGoal')}</span></button>}
                        {currentUser ? (
                            <div className="flex items-center gap-2 sm:gap-3">
                               <div className="flex items-center">
                                 <UserCircleIcon className="h-8 w-8 text-slate-400 flex-shrink-0" />
                               </div>
                                <span className="text-sm font-medium text-slate-300 hidden sm:block truncate max-w-[150px]">{currentUser.email}</span>
                                <button onClick={handleLogout} className="bg-slate-700 hover:bg-red-600 text-white font-bold p-2 rounded-lg transition-colors duration-200 flex-shrink-0" aria-label={t('logout')}><LogoutIcon className="h-5 w-5" /></button>
                            </div>
                        ) : (
                            <button onClick={() => setIsAuthModalOpen(true)} className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 text-base"><UserCircleIcon className="h-6 w-6" /><span className="hidden sm:block">{t('loginRegister')}</span></button>
                        )}
                    </div>
                </header>

                <main>
                    {view === 'welcome' && <Welcome onStart={() => setView('main')} />}
                    {view === 'main' && (
                        <RoadmapDisplay
                            roadmap={roadmap} userPlans={userPlans} isLoading={false} error={error}
                            onToggleStep={toggleStepCompletion} onAddUserPlanClick={handleOpenAddForm}
                            onEditUserPlan={handleOpenEditForm} onDeleteUserPlan={handleDeleteUserPlan}
                            onGoalSubmit={handleGoalSubmit} userGoal={userGoal} onAskAI={handleOpenChat}
                            onAdjustStep={handleOpenAdjustModal} totalXp={totalXp} onPublish={handlePublishRoadmap}
                            isLoggedIn={!!currentUser}
                        />
                    )}
                    {view === 'gallery' && (
                        <>
                           {/* Gallery logic remains the same */}
                        </>
                    )}
                </main>
            </div>
            <Footer 
                onOpenPrivacyPolicy={() => setIsPrivacyModalOpen(true)}
                onOpenAbout={() => setIsAboutModalOpen(true)}
                onOpenContact={() => setIsContactModalOpen(true)}
            />
        </div>
    );
};

export default App;
