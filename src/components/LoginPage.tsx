import { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Building2 } from 'lucide-react';

export function LoginPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(t('login.invalidCredentials'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#8D784A] to-[#005a7a] rounded-xl flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8 text-[#FEFEFE]" />
            </div>
            <h1 className="text-2xl font-bold text-[#8D784A]">{t('login.title')}</h1>
            <p className="text-[#8D784A] mt-1">{t('login.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#8D784A] mb-2">
                {t('login.emailLabel')}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                placeholder={t('login.emailPlaceholder')}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#8D784A] mb-2">
                {t('login.passwordLabel')}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-[#CCBBA1] rounded-lg focus:ring-2 focus:ring-[#8D784A] focus:border-transparent transition-all"
                placeholder={t('login.passwordPlaceholder')}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#8D784A] text-[#FEFEFE] py-3 rounded-lg font-medium hover:bg-[#005a7a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t('login.signingIn') : t('login.signIn')}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#CCBBA1]">
            <p className="text-center text-sm text-[#8D784A]">
              {t('login.poweredBy')} <span className="font-semibold">GG Projekte</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
