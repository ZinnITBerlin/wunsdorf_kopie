import { useState } from 'react';
import { User, Globe, ChevronDown, LogOut } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

export function Header() {
  const { language, setLanguage, t } = useLanguage();
  const { user, profile, signOut } = useAuth();
  const [isLangOpen, setIsLangOpen] = useState(false);

  // Helper to get role display name
  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'buyer': return t('header.buyer');
      case 'admin': return t('header.admin');
      case 'viewer': return t('header.viewer');
      default: return role;
    }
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

          <div className="flex items-center gap-4">
            {user && profile ? (
              <>
                {/* User Info */}
                <div className="hidden md:flex items-center space-x-3 bg-[#CCBBA1]/10 px-4 py-2 rounded-lg">
                  <User className="h-4 w-4 text-[#8D784A]" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-700">
                      {profile.full_name || profile.email.split('@')[0]}
                    </span>
                    <span className="text-xs text-gray-500">
                      {profile.email}
                    </span>
                  </div>
                  <span className="px-2 py-1 bg-[#8D784A]/10 text-[#8D784A] text-xs font-medium rounded-full">
                    {getRoleDisplayName(profile.role)}
                  </span>
                </div>

                {/* Logout Button */}
                <button
                  onClick={() => signOut()}
                  className="inline-flex items-center px-4 py-2.5 border border-[#CCBBA1] text-sm font-medium rounded-lg text-[#8D784A] hover:bg-[#CCBBA1]/10 transition-colors"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </button>
              </>
            ) : null}

            {/* Language Selector */}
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
          </div>
        </div>
      </div>
    </header>
  );
}
