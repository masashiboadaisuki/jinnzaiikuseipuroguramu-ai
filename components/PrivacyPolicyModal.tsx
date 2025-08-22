
import React from 'react';
import { XIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface PrivacyPolicyModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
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
                className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-3xl relative max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex-shrink-0 pb-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-100">{t('privacyPolicy')}</h3>
                    <button 
                        onClick={onClose} 
                        className="text-slate-500 hover:text-slate-200 p-1 rounded-full transition-colors"
                        aria-label={t('close')}
                    >
                        <XIcon className="h-6 w-6" />
                    </button>
                </header>
                <div className="flex-grow mt-4 pr-2 overflow-y-auto text-slate-300 text-sm space-y-4">
                    <p>{t('privacyPolicyIntro')}</p>
                    
                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('privacyPolicySection1Title')}</h4>
                        <p>{t('privacyPolicySection1Text1')}</p>
                        <ul className="list-disc list-inside pl-4 mt-1 space-y-1">
                            <li>{t('privacyPolicySection1Bullet1')}</li>
                            <li>{t('privacyPolicySection1Bullet2')}</li>
                            <li>{t('privacyPolicySection1Bullet3')}</li>
                        </ul>
                    </section>

                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('privacyPolicySection2Title')}</h4>
                        <p dangerouslySetInnerHTML={{ __html: t('privacyPolicySection2Text1') }}></p>
                        <p dangerouslySetInnerHTML={{ __html: t('privacyPolicySection2Text2') }}></p>
                    </section>
                    
                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('privacyPolicySection3Title')}</h4>
                        <p>{t('privacyPolicySection3Text1')}</p>
                    </section>

                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('privacyPolicySection4Title')}</h4>
                        <p>{t('privacyPolicySection4Text1')}</p>
                    </section>

                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('privacyPolicySection5Title')}</h4>
                        <p>{t('privacyPolicySection5Text1')}</p>
                    </section>
                    
                    <section>
                        <h4 className="font-bold text-slate-100 text-base mb-2">{t('privacyPolicySection6Title')}</h4>
                        <p>{t('privacyPolicySection6Text1')}</p>
                    </section>

                    <p className="mt-6 text-right">{t('effectiveDate')}: {new Date().toLocaleDateString(t('locale'))}</p>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicyModal;