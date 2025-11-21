import { MapPin, Clock, Users } from 'lucide-react';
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
}

interface DecesCardProps {
  deces: Deces;
  onClick: () => void;
  darkMode: boolean;
}

export default function DecesCard({ deces, onClick, darkMode }: DecesCardProps) {
  const { language, t } = useLanguage();
  
  return (
    <div
      onClick={onClick}
      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {deces.photo && (
            <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
              <img src={deces.photo} alt={deces.nom} className="w-full h-full object-cover" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <h3 className={`text-lg mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">
              {deces.nom}
            </h3>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-3`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              {deces.age} {t('years')}
            </p>
            
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className={`w-4 h-4 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0 mt-0.5`} />
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
                  {deces.lieuJanaza}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className={`w-4 h-4 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0`} />
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
                  {deces.heureJanaza}
                </p>
              </div>
              
              {deces.proches.length > 0 && (
                <div className="flex items-center gap-2">
                  <Users className={`w-4 h-4 ${darkMode ? 'text-amber-400' : 'text-blue-900'} flex-shrink-0`} />
                  <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} truncate`} dir="rtl">
                    {deces.proches.slice(0, 2).join(' • ')}
                    {deces.proches.length > 2 && ` +${deces.proches.length - 2}`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className={`px-4 py-2 ${darkMode ? 'bg-gray-900/50' : 'bg-blue-50'} border-t ${darkMode ? 'border-gray-700' : 'border-blue-100'}`}>
        <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-blue-700'} text-center`} dir="rtl">
          {t('prayer1')}
        </p>
      </div>
    </div>
  );
}