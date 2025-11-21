import { useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArrowLeft, Search } from 'lucide-react';
import DecesCard from './DecesCard';
import { toast } from 'sonner@2.0.3';
import { Timestamp } from 'firebase/firestore';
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

interface SearchScreenProps {
  onBack: () => void;
  onViewDetail: (id: string) => void;
  darkMode: boolean;
}

export default function SearchScreen({ onBack, onViewDetail, darkMode }: SearchScreenProps) {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Deces[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error(t('fillAllFields'));
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      // Search by name (contains)
      const q = query(
        collection(db, 'deces'),
        orderBy('dateDeces', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const allDeces = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Deces));

      // Filter by name (case-insensitive contains)
      const filtered = allDeces.filter(deces => 
        deces.nom.toLowerCase().includes(searchQuery.toLowerCase())
      );

      setResults(filtered);
      
      if (filtered.length === 0) {
        toast.info(t('noResults'));
      }
    } catch (error) {
      console.error('Error searching:', error);
      toast.error(t('dataLoadError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 ${darkMode ? 'bg-blue-900' : 'bg-blue-900'} text-white shadow-lg`}>
        <div className="flex items-center gap-3 p-4">
          <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg" dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('search')}</h1>
        </div>
      </header>

      <div className="p-4">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder={t('searchByName')}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className={`w-full ${darkMode ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-300'} border rounded-xl px-4 py-3 ${language === 'ar' ? 'pr-12' : 'pl-12'} focus:outline-none focus:ring-2 focus:ring-amber-400`}
              />
              <Search className={`absolute ${language === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-3 bg-amber-400 hover:bg-amber-500 text-blue-900 rounded-xl transition-colors disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-900"></div>
              ) : (
                <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('search')}</span>
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
          </div>
        ) : searched && results.length === 0 ? (
          <div className={`text-center py-12 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md`}>
            <Search className={`w-16 h-16 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('noResults')}
            </p>
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-4">
            <h2 className={`text-lg ${darkMode ? 'text-white' : 'text-gray-800'} mb-3`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('results')} ({results.length})
            </h2>
            {results.map(deces => (
              <DecesCard
                key={deces.id}
                deces={deces}
                onClick={() => onViewDetail(deces.id)}
                darkMode={darkMode}
              />
            ))}
          </div>
        ) : (
          <div className={`text-center py-12 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md`}>
            <Search className={`w-16 h-16 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {t('searchPlaceholder')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}