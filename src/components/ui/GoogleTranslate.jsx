import React, { useEffect, useState } from 'react';

/**
 * Google Translate Widget Component with Custom Button
 * Adds Hindi, Marathi, and English translation support to the app
 */
const GoogleTranslate = () => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [currentLang, setCurrentLang] = useState('en');

    const languages = [
        { code: 'en', label: 'EN', flag: '🇬🇧', name: 'English' },
        { code: 'hi', label: 'हि', flag: '🇮🇳', name: 'हिंदी' },
        { code: 'mr', label: 'मर', flag: '🇮🇳', name: 'मराठी' }
    ];

    useEffect(() => {
        // Add Google Translate script if not already present
        if (!document.getElementById('google-translate-script')) {
            const script = document.createElement('script');
            script.id = 'google-translate-script';
            script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
            script.async = true;
            document.body.appendChild(script);
        }

        // Initialize Google Translate (hidden)
        window.googleTranslateElementInit = () => {
            if (window.google && window.google.translate) {
                new window.google.translate.TranslateElement(
                    {
                        pageLanguage: 'en',
                        includedLanguages: 'en,hi,mr',
                        autoDisplay: false,
                    },
                    'google_translate_element_hidden'
                );
                setIsLoaded(true);
            }
        };

        // Check current language from cookie
        const checkLanguage = () => {
            const cookie = document.cookie.match(/googtrans=\/[^/]+\/([^;]+)/);
            if (cookie && cookie[1]) {
                setCurrentLang(cookie[1]);
            }
        };
        checkLanguage();

        return () => {
            delete window.googleTranslateElementInit;
        };
    }, []);

    const handleLanguageChange = (langCode) => {
        setCurrentLang(langCode);

        // Set the Google Translate cookie
        const domain = window.location.hostname;
        document.cookie = `googtrans=/en/${langCode}; path=/; domain=${domain}`;
        document.cookie = `googtrans=/en/${langCode}; path=/`;

        // Trigger translation by clicking the hidden Google Translate element
        const frame = document.querySelector('.goog-te-menu-frame');
        if (frame) {
            const frameDoc = frame.contentDocument || frame.contentWindow.document;
            const items = frameDoc.querySelectorAll('.goog-te-menu2-item span.text');
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (
                    (langCode === 'hi' && text.includes('hindi')) ||
                    (langCode === 'mr' && text.includes('marathi')) ||
                    (langCode === 'en' && text.includes('english'))
                ) {
                    item.click();
                }
            });
        } else {
            // Fallback: reload the page to apply translation
            window.location.reload();
        }
    };

    return (
        <div className="language-selector">
            {/* Hidden Google Translate element */}
            <div
                id="google_translate_element_hidden"
                style={{ display: 'none', position: 'absolute', opacity: 0 }}
            />

            {/* Custom Language Buttons */}
            <div className="flex gap-1.5">
                {languages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
              flex items-center gap-1.5
              ${currentLang === lang.code
                                ? 'bg-primary-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }
            `}
                        title={lang.name}
                    >
                        <span className="text-base">{lang.flag}</span>
                        <span>{lang.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default GoogleTranslate;
