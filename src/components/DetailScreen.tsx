import { useState, useEffect } from 'react';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ArrowLeft, MapPin, Clock, Calendar, Users, Map } from 'lucide-react';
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

interface DetailScreenProps {
  decesId: string;
  onBack: () => void;
  darkMode: boolean;
}

export default function DetailScreen({ decesId, onBack, darkMode }: DetailScreenProps) {
  const [deces, setDeces] = useState<Deces | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeces();
  }, [decesId]);

  const loadDeces = async () => {
    try {
      const docRef = doc(db, 'deces', decesId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setDeces({ id: docSnap.id, ...docSnap.data() } as Deces);
      } else {
        toast.error('لم يتم العثور على البيانات');
        onBack();
      }
    } catch (error) {
      console.error('Error loading deces:', error);
      toast.error('خطأ في تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (!deces) {
    return null;
  }

  const formattedDate = deces.dateDeces.toDate().toLocaleDateString('ar-TN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 ${darkMode ? 'bg-blue-900' : 'bg-blue-900'} text-white shadow-lg`}>
        <div className="flex items-center gap-3 p-4">
          <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg" dir="rtl">تفاصيل التعزية</h1>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Photo */}
        {deces.photo && (
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-gray-200 shadow-lg">
            <img src={deces.photo} alt={deces.nom} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Main Info Card */}
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
          <div className="text-center mb-6">
            <h2 className={`text-2xl mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">
              {deces.nom}
            </h2>
            <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} dir="rtl">
              {deces.age} سنة
            </p>
          </div>

          <div className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} pt-4 space-y-4`}>
            <div className="flex items-start gap-3">
              <Calendar className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0 mt-1`} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`} dir="rtl">تاريخ الوفاة</p>
                <p className={`${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">{formattedDate}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0 mt-1`} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`} dir="rtl">مكان الجنازة</p>
                <p className={`${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">{deces.lieuJanaza}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0 mt-1`} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`} dir="rtl">وقت الجنازة</p>
                <p className={`${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">{deces.heureJanaza}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Map className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0 mt-1`} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`} dir="rtl">مكان الدفن</p>
                <p className={`${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">{deces.lieuEnterrement}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Family Card */}
        {deces.proches.length > 0 && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <div className="flex items-center gap-2 mb-4">
              <Users className={`w-5 h-5 ${darkMode ? 'text-amber-400' : 'text-blue-900'}`} />
              <h3 className={`text-lg ${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">الأقارب والمعزون</h3>
            </div>
            <div className="space-y-2">
              {deces.proches.map((proche, index) => (
                <div
                  key={index}
                  className={`p-3 ${darkMode ? 'bg-gray-900/50' : 'bg-gray-50'} rounded-lg`}
                >
                  <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">{proche}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prayer */}
        <div className={`${darkMode ? 'bg-blue-900/50' : 'bg-blue-50'} rounded-xl p-6 text-center border ${darkMode ? 'border-blue-800' : 'border-blue-100'}`}>
          <p className={`text-lg ${darkMode ? 'text-amber-300' : 'text-blue-900'} mb-2`} dir="rtl">
            إنا لله وإنا إليه راجعون
          </p>
          <p className={`text-sm ${darkMode ? 'text-blue-200' : 'text-blue-700'}`} dir="rtl">
            اللهم اغفر له وارحمه واجعل قبره روضة من رياض الجنة
          </p>
        </div>
      </div>
    </div>
  );
}
