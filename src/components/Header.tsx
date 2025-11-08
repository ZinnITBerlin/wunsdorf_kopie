import { User, Shield, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  viewMode: 'buyer' | 'admin';
  onViewModeChange: (mode: 'buyer' | 'admin') => void;
}

export function Header({ viewMode, onViewModeChange }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="bg-white shadow-sm border-b border-[#CCBBA1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold text-[#8D784A] tracking-tight">WÜNSDORF</h1>
              <p className="text-xs text-[#8D784A]/70 uppercase tracking-wider">Green Living Apartments</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-[#CCBBA1]/20 rounded-lg">
              <Globe className="w-4 h-4 text-[#8D784A]" />
              <button
                onClick={() => setLanguage('de')}
                className={`px-2 py-1 rounded text-sm font-medium transition-all ${
                  language === 'de'
                    ? 'bg-[#8D784A] text-[#FEFEFE]'
                    : 'text-[#8D784A] hover:bg-[#CCBBA1]/30'
                }`}
              >
                DE
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded text-sm font-medium transition-all ${
                  language === 'en'
                    ? 'bg-[#8D784A] text-[#FEFEFE]'
                    : 'text-[#8D784A] hover:bg-[#CCBBA1]/30'
                }`}
              >
                EN
              </button>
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
