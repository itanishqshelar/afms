import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, getStoredLanguage, setStoredLanguage } from '../../utils/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguageState] = useState('en');

    useEffect(() => {
        // Load stored language preference on mount
        const storedLang = getStoredLanguage();
        setLanguageState(storedLang);
    }, []);

    const setLanguage = (langCode) => {
        setLanguageState(langCode);
        setStoredLanguage(langCode);
    };

    // Translation function
    const t = (key) => {
        const keys = key.split('.');
        let value = translations[language];

        for (const k of keys) {
            if (value && value[k] !== undefined) {
                value = value[k];
            } else {
                // Fallback to English
                value = translations['en'];
                for (const fallbackKey of keys) {
                    value = value?.[fallbackKey];
                }
                break;
            }
        }

        return value || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

export default LanguageContext;
