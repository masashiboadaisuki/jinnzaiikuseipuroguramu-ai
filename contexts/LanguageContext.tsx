
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { translations } from '../translations';

export type Language = 'ja' | 'en';

interface LanguageContextType {
    lang: Language;
    setLang: (lang: Language) => void;
    t: (key: string, replacements?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// A simple key-value type for our translation dictionary
type TranslationDict = { [key: string]: string | TranslationDict };

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    const [lang, setLang] = useState<Language>(() => {
        // Check for saved language preference
        const savedLang = localStorage.getItem('success_path_lang');
        if (savedLang === 'ja' || savedLang === 'en') {
            return savedLang;
        }
        // Default based on browser language
        const browserLang = navigator.language.split('-')[0];
        return browserLang === 'ja' ? 'ja' : 'en';
    });

    useEffect(() => {
        // Update html lang attribute for accessibility
        document.documentElement.lang = lang;
        // Save language preference
        localStorage.setItem('success_path_lang', lang);
    }, [lang]);
    
    const t = (key: string, replacements: Record<string, string> = {}): string => {
        const langDict = translations[lang] as TranslationDict;
        // Fallback to English if key not found in current language
        let text = (langDict[key] as string) || (translations.en[key as keyof typeof translations.en] as string) || key;

        // Simple replacement for variables like {name}
        Object.keys(replacements).forEach(rKey => {
            const regex = new RegExp(`\\{${rKey}\\}`, 'g');
            text = text.replace(regex, replacements[rKey]);
        });
        
        return text;
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};