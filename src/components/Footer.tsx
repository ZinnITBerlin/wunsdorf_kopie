import { Mail, Phone } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#8D784A] text-[#FEFEFE] py-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h3 className="text-base font-bold mb-4">{t('footer.contact')}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
          <div className="text-[#FEFEFE]/90">
            <p className="font-semibold text-[#FEFEFE]">GG Projektgesellschaft mbH & Co. Wohnpark Wünsdorf KG</p>
            <p>Märkische Straße 71</p>
            <p>15806 Zossen</p>
          </div>

          <div className="text-[#FEFEFE]/90 space-y-2">
            <a
              href="tel:+4933779669720"
              className="flex items-center gap-2 hover:text-[#FEFEFE] transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>+49 3377 96697-20</span>
            </a>
            <a
              href="mailto:zos@gg-projekte.com"
              className="flex items-center gap-2 hover:text-[#FEFEFE] transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>zos(at)gg-projekte.com</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
