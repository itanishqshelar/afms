// Translation strings for Hindi and Marathi support on Login page
// Language codes: 'en' (English), 'hi' (Hindi), 'mr' (Marathi)

export const translations = {
    en: {
        appTitle: 'Construction FMS',
        appSubtitle: 'Field Management System',
        login: 'Login',
        username: 'Username',
        usernamePlaceholder: 'Enter your username',
        password: 'Password',
        passwordPlaceholder: 'Enter your password',
        role: 'Role',
        rolePlaceholder: 'Select your role',
        loginButton: 'Login',
        loggingIn: 'Logging in...',
        loginFailed: 'Login failed',
        loginError: 'An error occurred during login',
        copyright: '© 2026 Construction Field Management System',
        roles: {
            siteWorker: 'Site Worker',
            siteEngineer: 'Site Engineer',
            projectManager: 'Project Manager',
            accounts: 'Accounts',
            owner: 'Owner'
        }
    },
    hi: {
        appTitle: 'कंस्ट्रक्शन FMS',
        appSubtitle: 'फील्ड प्रबंधन प्रणाली',
        login: 'लॉगिन',
        username: 'उपयोगकर्ता नाम',
        usernamePlaceholder: 'अपना उपयोगकर्ता नाम दर्ज करें',
        password: 'पासवर्ड',
        passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
        role: 'भूमिका',
        rolePlaceholder: 'अपनी भूमिका चुनें',
        loginButton: 'लॉगिन करें',
        loggingIn: 'लॉगिन हो रहा है...',
        loginFailed: 'लॉगिन विफल',
        loginError: 'लॉगिन के दौरान एक त्रुटि हुई',
        copyright: '© 2026 कंस्ट्रक्शन फील्ड प्रबंधन प्रणाली',
        roles: {
            siteWorker: 'साइट वर्कर',
            siteEngineer: 'साइट इंजीनियर',
            projectManager: 'प्रोजेक्ट मैनेजर',
            accounts: 'अकाउंट्स',
            owner: 'मालिक'
        }
    },
    mr: {
        appTitle: 'कंस्ट्रक्शन FMS',
        appSubtitle: 'फील्ड व्यवस्थापन प्रणाली',
        login: 'लॉगिन',
        username: 'वापरकर्ता नाव',
        usernamePlaceholder: 'तुमचे वापरकर्ता नाव प्रविष्ट करा',
        password: 'पासवर्ड',
        passwordPlaceholder: 'तुमचा पासवर्ड प्रविष्ट करा',
        role: 'भूमिका',
        rolePlaceholder: 'तुमची भूमिका निवडा',
        loginButton: 'लॉगिन करा',
        loggingIn: 'लॉगिन होत आहे...',
        loginFailed: 'लॉगिन अयशस्वी',
        loginError: 'लॉगिन दरम्यान त्रुटी आली',
        copyright: '© 2026 कंस्ट्रक्शन फील्ड व्यवस्थापन प्रणाली',
        roles: {
            siteWorker: 'साइट कामगार',
            siteEngineer: 'साइट इंजिनिअर',
            projectManager: 'प्रकल्प व्यवस्थापक',
            accounts: 'अकाउंट्स',
            owner: 'मालक'
        }
    }
};

// Language options for the selector
export const languages = [
    { code: 'en', label: 'EN', fullName: 'English' },
    { code: 'hi', label: 'हि', fullName: 'हिंदी' },
    { code: 'mr', label: 'मर', fullName: 'मराठी' }
];

// Get stored language or default to English
export const getStoredLanguage = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('afms_language') || 'en';
    }
    return 'en';
};

// Store language preference
export const setStoredLanguage = (langCode) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('afms_language', langCode);
    }
};

// Get translation for a key
export const t = (langCode, key) => {
    const keys = key.split('.');
    let value = translations[langCode];

    for (const k of keys) {
        if (value && value[k]) {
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
