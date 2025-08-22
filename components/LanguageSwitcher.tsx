
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Language } from '../contexts/LanguageContext';

const LanguageSwitcher: React.FC = () => {
    const { lang, setLang } = useLanguage();

    const switchLanguage = (newLang: Language) => {
        if (newLang !== lang) {
            setLang(newLang);
        }
    };

    return (
        <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5 text-sm">
            <button
                onClick={() => switchLanguage('ja')}
                className={`px-2 py-1 rounded-md transition-colors ${lang === 'ja' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}
                aria-pressed={lang === 'ja'}
            >
                日本語
            </button>
            <button
                onClick={() => switchLanguage('en')}
                className={`px-2 py-1 rounded-md transition-colors ${lang === 'en' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}
                aria-pressed={lang === 'en'}
            >
                English
            </button>
        </div>
    );
};

export default LanguageSwitcher;
