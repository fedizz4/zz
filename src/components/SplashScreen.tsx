import { Moon, Eye, LogIn, Languages } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface SplashScreenProps {
  onViewDeaths: () => void;
  onLogin: () => void;
}

export default function SplashScreen({ onViewDeaths, onLogin }: SplashScreenProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 flex flex-col items-center justify-center p-6">
      {/* Language Switcher */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => setLanguage('fr')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            language === 'fr' 
              ? 'bg-amber-400 text-blue-900' 
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          FR
        </button>
        <button
          onClick={() => setLanguage('ar')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            language === 'ar' 
              ? 'bg-amber-400 text-blue-900' 
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          AR
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-400 blur-3xl opacity-20 rounded-full"></div>
              <Moon className="w-24 h-24 text-amber-400 relative z-10" strokeWidth={1.5} />
            </div>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-white text-3xl">{t('appName')}</h1>
            <h2 className="text-amber-300 text-2xl" dir="rtl">{t('appNameAr')}</h2>
            <p className="text-blue-200 text-sm mt-6 opacity-75" dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('inMemory')}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={onViewDeaths}
            className="w-full bg-amber-400 hover:bg-amber-500 text-blue-900 py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3 group"
          >
            <Eye className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="text-lg" dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('viewDeaths')}
            </span>
          </button>

          <button
            onClick={onLogin}
            className="w-full bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl backdrop-blur-lg border border-white/30 flex items-center justify-center gap-3 group"
          >
            <LogIn className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="text-lg" dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('loginAsContributor')}
            </span>
          </button>
        </div>
      </div>

      <div className="absolute bottom-8 text-center">
        <p className="text-blue-300 text-sm opacity-75" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          {t('prayer1')}
        </p>
      </div>
    </div>
  );
}