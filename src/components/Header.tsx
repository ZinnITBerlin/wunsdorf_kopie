import { User, Shield, Globe, ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useState } from 'react';

interface HeaderProps {
  viewMode: 'buyer' | 'admin';
  onViewModeChange: (mode: 'buyer' | 'admin') => void;
}

export function Header({ viewMode, onViewModeChange }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);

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
                onClick={() => setLanguageDropdownOpen(!languageDropdownOpen)}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#CCBBA1]/20 rounded-lg hover:bg-[#CCBBA1]/30 transition-all"
              >
                <Globe className="w-4 h-4 text-[#8D784A]" />
                <span className="text-sm font-medium text-[#8D784A] uppercase">{language}</span>
                <ChevronDown className={`w-4 h-4 text-[#8D784A] transition-transform ${languageDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {languageDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setLanguageDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-[#CCBBA1] overflow-hidden z-20">
                    <button
                      onClick={() => {
                        setLanguage('de');
                        setLanguageDropdownOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                        language === 'de'
                          ? 'bg-[#8D784A] text-white font-medium'
                          : 'text-[#8D784A] hover:bg-[#CCBBA1]/20'
                      }`}
                    >
                      Deutsch (DE)
                    </button>
                    <button
                      onClick={() => {
                        setLanguage('en');
                        setLanguageDropdownOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                        language === 'en'
                          ? 'bg-[#8D784A] text-white font-medium'
                          : 'text-[#8D784A] hover:bg-[#CCBBA1]/20'
                      }`}
                    >
                      English (EN)
                    </button>
                  </div>
                </>
              )}
            </div>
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
          </div>
        </div>
      </div>
    </header>
  );
}
