import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { Moon, Search, Archive, Plus, Menu, X, Moon as MoonIcon, Sun, LogOut, Settings, Eye, Languages } from 'lucide-react';
import { UserData } from '../App';
import DecesCard from './DecesCard';
import { toast } from 'sonner@2.0.3';
import { useLanguage } from '../contexts/LanguageContext';

interface Deces {
  id: string;
  nom: string;
  age: number;
  dateDeces: Timestamp;
  lieuJanaza: string;
  heureJanaza: string;
  lieuEnterrement: string;
  proches: string[];
  photo?: string;
  creePar: string;
  creeLe: Timestamp;
}

interface HomeScreenProps {
  userData: UserData | null;
  mode: 'visitor' | 'authenticated';
  onNavigate: (screen: 'home' | 'search' | 'archive' | 'add' | 'admin') => void;
  onViewDetail: (id: string) => void;
  onBackToSplash: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function HomeScreen({ userData, mode, onNavigate, onViewDetail, onBackToSplash, darkMode, onToggleDarkMode }: HomeScreenProps) {
  const { language, setLanguage, t } = useLanguage();
  const [decesList, setDecesList] = useState<Deces[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadTodayDeces();
  }, []);

  const loadTodayDeces = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const q = query(
        collection(db, 'deces'),
        where('dateDeces', '>=', Timestamp.fromDate(today)),
        where('dateDeces', '<', Timestamp.fromDate(tomorrow)),
        orderBy('dateDeces', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Deces));

      setDecesList(data);
    } catch (error) {
      console.error('Error loading deces:', error);
      toast.error(t('dataLoadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success(t('logoutSuccess'));
      onBackToSplash();
    } catch (error) {
      toast.error(t('logoutError'));
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 ${darkMode ? 'bg-blue-900' : 'bg-blue-900'} text-white shadow-lg`}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Moon className="w-6 h-6 text-amber-400" strokeWidth={1.5} />
            <div>
              <h1 className="text-lg">{t('appName')}</h1>
              <p className="text-xs text-amber-300" dir="rtl">{t('appNameAr')}</p>
            </div>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Menu Dropdown */}
        {menuOpen && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="p-2 space-y-1">
              {/* Language Toggle */}
              <div className="flex items-center justify-between p-3">
                <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
                  <Languages className="w-5 h-5 inline mr-2" />
                  {language === 'ar' ? 'اللغة' : 'Langue'}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLanguage('fr')}
                    className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                      language === 'fr' 
                        ? 'bg-amber-400 text-blue-900' 
                        : `${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'} hover:bg-gray-300`
                    }`}
                  >
                    FR
                  </button>
                  <button
                    onClick={() => setLanguage('ar')}
                    className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                      language === 'ar' 
                        ? 'bg-amber-400 text-blue-900' 
                        : `${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'} hover:bg-gray-300`
                    }`}
                  >
                    AR
                  </button>
                </div>
              </div>

              <button
                onClick={onToggleDarkMode}
                className={`w-full flex items-center gap-3 p-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-lg transition-colors ${darkMode ? 'text-white' : 'text-gray-800'}`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{darkMode ? t('lightMode') : t('darkMode')}</span>
              </button>
              
              {mode === 'authenticated' && userData?.role === 'admin' && (
                <button
                  onClick={() => {
                    onNavigate('admin');
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 p-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-lg transition-colors ${darkMode ? 'text-white' : 'text-gray-800'}`}
                >
                  <Settings className="w-5 h-5" />
                  <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('dashboard')}</span>
                </button>
              )}
              
              {mode === 'authenticated' ? (
                <button
                  onClick={handleLogout}
                  className={`w-full flex items-center gap-3 p-3 ${darkMode ? 'hover:bg-red-900/20' : 'hover:bg-red-50'} rounded-lg transition-colors text-red-600`}
                >
                  <LogOut className="w-5 h-5" />
                  <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('logout')}</span>
                </button>
              ) : (
                <button
                  onClick={onBackToSplash}
                  className={`w-full flex items-center gap-3 p-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-lg transition-colors ${darkMode ? 'text-white' : 'text-gray-800'}`}
                >
                  <LogOut className="w-5 h-5" />
                  <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('back')}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Visitor Badge */}
      {mode === 'visitor' && (
        <div className={`${darkMode ? 'bg-blue-900/50' : 'bg-blue-100'} border-b ${darkMode ? 'border-blue-800' : 'border-blue-200'} p-3`}>
          <div className="flex items-center justify-center gap-2">
            <Eye className={`w-4 h-4 ${darkMode ? 'text-blue-300' : 'text-blue-700'}`} />
            <p className={`text-sm ${darkMode ? 'text-blue-200' : 'text-blue-700'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('viewOnly')}
            </p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-4 space-y-3">
        <div className={`grid ${mode === 'authenticated' ? 'grid-cols-3' : 'grid-cols-2'} gap-3`}>
          <button
            onClick={() => onNavigate('search')}
            className={`flex flex-col items-center gap-2 p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md hover:shadow-lg transition-shadow`}
          >
            <Search className={`w-6 h-6 ${darkMode ? 'text-amber-400' : 'text-blue-900'}`} />
            <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-800'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('search')}</span>
          </button>
          
          <button
            onClick={() => onNavigate('archive')}
            className={`flex flex-col items-center gap-2 p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md hover:shadow-lg transition-shadow`}
          >
            <Archive className={`w-6 h-6 ${darkMode ? 'text-amber-400' : 'text-blue-900'}`} />
            <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-800'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('archive')}</span>
          </button>
          
          {mode === 'authenticated' && (
            <button
              onClick={() => onNavigate('add')}
              className="flex flex-col items-center gap-2 p-4 bg-amber-400 rounded-xl shadow-md hover:shadow-lg transition-shadow"
            >
              <Plus className="w-6 h-6 text-blue-900" />
              <span className="text-sm text-blue-900" dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('add')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Today's Deces */}
      <div className="p-4">
        <h2 className={`text-xl mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('deathsToday')}</h2>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
          </div>
        ) : decesList.length === 0 ? (
          <div className={`text-center py-12 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md`}>
            <Moon className={`w-16 h-16 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('noDeathsToday')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {decesList.map(deces => (
              <DecesCard
                key={deces.id}
                deces={deces}
                onClick={() => onViewDetail(deces.id)}
                darkMode={darkMode}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
