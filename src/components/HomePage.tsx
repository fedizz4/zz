import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Deces } from '../types';
import { DecesCard } from './DecesCard';
import { DecesDetail } from './DecesDetail';
import { Bell, AlertCircle } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [decesList, setDecesList] = useState<Deces[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeces, setSelectedDeces] = useState<Deces | null>(null);

  useEffect(() => {
    loadTodayDeces();
  }, []);

  const loadTodayDeces = async () => {
    setLoading(true);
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

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dateDeces: doc.data().dateDeces.toDate(),
        creeLe: doc.data().creeLe.toDate()
      })) as Deces[];

      setDecesList(data);
    } catch (error) {
      console.error('Error loading deces:', error);
    } finally {
      setLoading(false);
    }
  };

  if (selectedDeces) {
    return (
      <DecesDetail
        deces={selectedDeces}
        onBack={() => setSelectedDeces(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl text-gray-800 dark:text-white">
                Décès du jour
              </h2>
              <p className="text-gray-600 dark:text-gray-400 font-arabic">
                وفيات اليوم
              </p>
            </div>
            <button className="p-3 bg-primary dark:bg-gold text-white rounded-full hover:opacity-90 transition-opacity relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                {decesList.length}
              </span>
            </button>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800 dark:text-blue-300">
              <p className="mb-1">Vous recevrez une notification à chaque nouvelle annonce.</p>
              <p className="text-xs opacity-80 font-arabic">ستتلقى إشعارًا لكل إعلان جديد</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
          </div>
        ) : decesList.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
            <div className="text-gray-400 dark:text-gray-500 mb-4">
              <Bell className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl text-gray-700 dark:text-gray-300 mb-2">
              Aucun décès aujourd'hui
            </h3>
            <p className="text-gray-500 dark:text-gray-400 font-arabic">
              لا توجد وفيات اليوم
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {decesList.map((deces) => (
              <DecesCard
                key={deces.id}
                deces={deces}
                onClick={() => setSelectedDeces(deces)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
