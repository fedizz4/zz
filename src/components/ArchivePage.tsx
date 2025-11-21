import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, limit, startAfter, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Deces } from '../types';
import { DecesCard } from './DecesCard';
import { DecesDetail } from './DecesDetail';
import { Archive, Calendar } from 'lucide-react';

export const ArchivePage: React.FC = () => {
  const [decesList, setDecesList] = useState<Deces[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeces, setSelectedDeces] = useState<Deces | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());

  const months = [
    { value: '', label: 'Tous les mois' },
    { value: '0', label: 'Janvier' },
    { value: '1', label: 'Février' },
    { value: '2', label: 'Mars' },
    { value: '3', label: 'Avril' },
    { value: '4', label: 'Mai' },
    { value: '5', label: 'Juin' },
    { value: '6', label: 'Juillet' },
    { value: '7', label: 'Août' },
    { value: '8', label: 'Septembre' },
    { value: '9', label: 'Octobre' },
    { value: '10', label: 'Novembre' },
    { value: '11', label: 'Décembre' }
  ];

  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { value: year.toString(), label: year.toString() };
  });

  useEffect(() => {
    loadArchive();
  }, [selectedMonth, selectedYear]);

  const loadArchive = async () => {
    setLoading(true);
    try {
      let startDate: Date;
      let endDate: Date;

      if (selectedMonth !== '') {
        // Specific month
        startDate = new Date(parseInt(selectedYear), parseInt(selectedMonth), 1);
        endDate = new Date(parseInt(selectedYear), parseInt(selectedMonth) + 1, 0, 23, 59, 59);
      } else {
        // Full year
        startDate = new Date(parseInt(selectedYear), 0, 1);
        endDate = new Date(parseInt(selectedYear), 11, 31, 23, 59, 59);
      }

      const q = query(
        collection(db, 'deces'),
        orderBy('dateDeces', 'desc')
      );

      const snapshot = await getDocs(q);
      let data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dateDeces: doc.data().dateDeces.toDate(),
        creeLe: doc.data().creeLe.toDate()
      })) as Deces[];

      // Filter by date range
      data = data.filter(deces => {
        const date = new Date(deces.dateDeces);
        return date >= startDate && date <= endDate;
      });

      setDecesList(data);
    } catch (error) {
      console.error('Error loading archive:', error);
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
          <h2 className="text-2xl text-gray-800 dark:text-white mb-1">
            Archive
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-arabic">
            الأرشيف
          </p>
        </div>

        <div className="mb-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
          <div className="flex items-center gap-2 mb-3 text-gray-700 dark:text-gray-300">
            <Calendar className="w-5 h-5 text-primary dark:text-gold" />
            <span>Filtrer par période</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {years.map(year => (
                <option key={year.value} value={year.value}>
                  {year.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
          </div>
        ) : decesList.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
            <Archive className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" />
            <h3 className="text-xl text-gray-700 dark:text-gray-300 mb-2">
              Aucun décès trouvé
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Aucun décès enregistré pour cette période
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-4 text-gray-700 dark:text-gray-300">
              <span className="text-primary dark:text-gold">{decesList.length}</span> décès trouvé(s)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {decesList.map((deces) => (
                <DecesCard
                  key={deces.id}
                  deces={deces}
                  onClick={() => setSelectedDeces(deces)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
