import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/context/AuthContext';
import { useLanguage } from '../components/context/LanguageContext';
import { languages } from '../utils/translations';
import { Input, Select } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { UserIcon } from '../components/ui/Icons';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Dynamic roles based on current language
  const roles = [
    { value: 'Site Worker', label: t('roles.siteWorker') },
    { value: 'Site Engineer', label: t('roles.siteEngineer') },
    { value: 'Project Manager', label: t('roles.projectManager') },
    { value: 'Accounts', label: t('roles.accounts') },
    { value: 'Owner', label: t('roles.owner') }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(formData.username, formData.password, formData.role);

      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setError(result.message || t('loginFailed'));
      }
    } catch (err) {
      setError(t('loginError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Language Selector */}
        <div className="flex justify-center mb-4">
          <div className="inline-flex bg-white/20 backdrop-blur-sm rounded-full p-1 shadow-lg">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${language === lang.code
                    ? 'bg-white text-primary-600 shadow-md'
                    : 'text-white hover:bg-white/10'
                  }`}
                title={lang.fullName}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4 shadow-lg">
            <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">{t('appTitle')}</h1>
          <p className="text-primary-100">{t('appSubtitle')}</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">{t('login')}</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('username')}
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder={t('usernamePlaceholder')}
              required
              icon={<UserIcon className="w-5 h-5" />}
            />

            <Input
              label={t('password')}
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={t('passwordPlaceholder')}
              required
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
            />

            <Select
              label={t('role')}
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={roles}
              required
              placeholder={t('rolePlaceholder')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
            >
              {loading ? t('loggingIn') : t('loginButton')}
            </Button>
          </form>



        </div>

        {/* Footer */}
        <p className="text-center text-primary-100 text-sm mt-6">
          {t('copyright')}
        </p>
      </div>
    </div>
  );
};

export default Login;
