import { useState } from 'react';
import { User, Shield, Globe, ChevronDown, Eye, LogOut } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  viewMode: 'buyer' | 'admin' | 'viewer';
  onViewModeChange: (mode: 'buyer' | 'admin' | 'viewer') => void;
}

export function Header({ viewMode, onViewModeChange }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { profile, signOut } = useAuth();
  const [isLangOpen, setIsLangOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="bg-white shadow-sm border-b border-[#CCBBA1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-4">
            <img
              src="/ZOS_210326_Logo.png"
              alt="Wünsdorf Green Living Apartments"
              className="h-16 w-auto"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#CCBBA1]/20 rounded-lg hover:bg-[#CCBBA1]/30 transition-all"
              >
                <Globe className="w-4 h-4 text-[#8D784A]" />
                <span className="text-sm font-medium text-[#8D784A]">{language.toUpperCase()}</span>
                <ChevronDown className={`w-4 h-4 text-[#8D784A] transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
              </button>
              {isLangOpen && (
                <div className="absolute top-full mt-2 right-0 bg-white border border-[#CCBBA1] rounded-lg shadow-lg overflow-hidden z-50">
                  <button
                    onClick={() => {
                      setLanguage('de');
                      setIsLangOpen(false);
                    }}
                    className={`w-full px-6 py-3 text-left text-sm font-medium transition-colors ${
                      language === 'de'
                        ? 'bg-[#8D784A] text-[#FEFEFE]'
                        : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
                    }`}
                  >
                    Deutsch
                  </button>
                  <button
                    onClick={() => {
                      setLanguage('en');
                      setIsLangOpen(false);
                    }}
                    className={`w-full px-6 py-3 text-left text-sm font-medium transition-colors ${
                      language === 'en'
                        ? 'bg-[#8D784A] text-[#FEFEFE]'
                        : 'text-[#8D784A] hover:bg-[#CCBBA1]/10'
                    }`}
                  >
                    English
                  </button>
                </div>
              )}
            </div>

            {profile?.role === 'buyer' && (
              <button
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium bg-[#8D784A] text-[#FEFEFE] shadow-md cursor-default"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{t('header.buyer')}</span>
              </button>
            )}

            {profile?.role === 'viewer' && (
              <button
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium bg-[#8D784A] text-[#FEFEFE] shadow-md cursor-default"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">{t('header.viewer')}</span>
              </button>
            )}

            {profile?.role === 'admin' && (
              <>
                <button
                  onClick={() => onViewModeChange('buyer')}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                    viewMode === 'buyer'
                      ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
                      : 'text-[#8D784A] hover:bg-[#CCBBA1]/20 border border-[#CCBBA1]'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{t('header.buyer')}</span>
                </button>
                <button
                  onClick={() => onViewModeChange('admin')}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                    viewMode === 'admin'
                      ? 'bg-[#8D784A] text-[#FEFEFE] shadow-md'
                      : 'text-[#8D784A] hover:bg-[#CCBBA1]/20 border border-[#CCBBA1]'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="hidden sm:inline">{t('header.admin')}</span>
                </button>
              </>
            )}

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-[#8D784A] hover:bg-red-50 hover:text-red-600 border border-[#CCBBA1] hover:border-red-300 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'de' ? 'Abmelden' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
