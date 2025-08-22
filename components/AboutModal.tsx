
import React from 'react';
import { XIcon, LogoIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface AboutModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
    const { t } = useLanguage();
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-2xl relative max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex-shrink-0 pb-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-100">{t('aboutThisSite')}</h3>
                    <button 
                        onClick={onClose} 
                        className="text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors"
                        aria-label={t('close')}
                    >
                        <XIcon className="h-6 w-6" />
                    </button>
                </header>
                <div className="flex-grow mt-4 pr-2 overflow-y-auto text-slate-300 text-sm space-y-4">
                   <div className="text-center mb-6">
                        <LogoIcon className="h-16 w-16 text-cyan-400 mx-auto mb-2" />
                        <h2 className="text-2xl font-bold">{t('appName')}</h2>
                   </div>
                    
                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('aboutConceptTitle')}</h4>
                        <p>{t('aboutConceptText1')}</p>
                        <p className="mt-2">{t('aboutConceptText2')}</p>
                        <p className="mt-2">{t('aboutConceptText3')}</p>
                    </section>
                    
                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('aboutDeveloperTitle')}</h4>
                        <p>{t('aboutDeveloperText1')}</p>
                        <p className="mt-2">{t('aboutDeveloperText2')}</p>
                    </section>

                    <p className="mt-6 text-center text-slate-400">{t('aboutFeedback')}</p>
                </div>
            </div>
        </div>
    );
};

export default AboutModal;
