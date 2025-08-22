
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface FooterProps {
    onOpenPrivacyPolicy: () => void;
    onOpenAbout: () => void;
    onOpenContact: () => void;
}

const Footer: React.FC<FooterProps> = ({ onOpenPrivacyPolicy, onOpenAbout, onOpenContact }) => {
    const { t } = useLanguage();
    return (
        <footer className="w-full mt-12 py-4 border-t border-slate-700 text-center text-xs text-slate-500">
            <div className="flex justify-center items-center gap-4">
                <button onClick={onOpenAbout} className="hover:text-slate-300 transition-colors">
                    {t('aboutThisSite')}
                </button>
                <span className="text-slate-600">|</span>
                <button onClick={onOpenPrivacyPolicy} className="hover:text-slate-300 transition-colors">
                    {t('privacyPolicy')}
                </button>
                <span className="text-slate-600">|</span>
                <button onClick={onOpenContact} className="hover:text-slate-300 transition-colors">
                    {t('contact')}
                </button>
            </div>
            <p className="mt-2">&copy; {new Date().getFullYear()} {t('appName')}. All Rights Reserved.</p>
        </footer>
    );
};

export default Footer;
