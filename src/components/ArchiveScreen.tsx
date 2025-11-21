import { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, where, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArrowLeft, Calendar } from 'lucide-react';
import DecesCard from './DecesCard';
import { toast } from 'sonner@2.0.3';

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

interface ArchiveScreenProps {
  onBack: () => void;
  onViewDetail: (id: string) => void;
  darkMode: boolean;
}

export default function ArchiveScreen({ onBack, onViewDetail, darkMode }: ArchiveScreenProps) {
  const [decesList, setDecesList] = useState<Deces[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    loadArchive();
  }, [selectedMonth]);

  const loadArchive = async () => {
    setLoading(true);
    try {
      let q;
      
      if (selectedMonth) {
        const [year, month] = selectedMonth.split('-');
        const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
        
        q = query(
          collection(db, 'deces'),
          where('dateDeces', '>=', Timestamp.fromDate(startDate)),
          where('dateDeces', '<=', Timestamp.fromDate(endDate)),
          orderBy('dateDeces', 'desc')
        );
      } else {
        q = query(
          collection(db, 'deces'),
          orderBy('dateDeces', 'desc')
        );
      }

      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Deces));

      setDecesList(data);
    } catch (error) {
      console.error('Error loading archive:', error);
      toast.error('خطأ في تحميل الأرشيف');
    } finally {
      setLoading(false);
    }
  };

  const groupByMonth = (decesList: Deces[]) => {
    const grouped: { [key: string]: Deces[] } = {};
    
    decesList.forEach(deces => {
      const date = deces.dateDeces.toDate();
      const monthKey = date.toLocaleDateString('ar-TN', { year: 'numeric', month: 'long' });
      
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(deces);
    });
    
    return grouped;
  };

  const groupedDeces = groupByMonth(decesList);

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 ${darkMode ? 'bg-blue-900' : 'bg-blue-900'} text-white shadow-lg`}>
        <div className="flex items-center gap-3 p-4">
          <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg" dir="rtl">الأرشيف</h1>
        </div>
      </header>

      <div className="p-4">
        {/* Month Filter */}
        <div className="mb-6">
          <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
            تصفية حسب الشهر
          </label>
          <div className="relative">
            <Calendar className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className={`w-full ${darkMode ? 'bg-gray-800 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-300'} border rounded-xl px-4 py-3 pl-12 focus:outline-none focus:ring-2 focus:ring-amber-400`}
            />
          </div>
        </div>

        {/* Archive List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
          </div>
        ) : decesList.length === 0 ? (
          <div className={`text-center py-12 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md`}>
            <Calendar className={`w-16 h-16 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`} dir="rtl">
              لا توجد سجلات في هذه الفترة
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedDeces).map(([month, deces]) => (
              <div key={month}>
                <h2 className={`text-lg mb-4 ${darkMode ? 'text-white' : 'text-gray-800'} flex items-center gap-2`} dir="rtl">
                  <Calendar className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-blue-900'}`} />
                  {month} ({deces.length})
                </h2>
                <div className="space-y-4">
                  {deces.map(d => (
                    <DecesCard
                      key={d.id}
                      deces={d}
                      onClick={() => onViewDetail(d.id)}
                      darkMode={darkMode}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
