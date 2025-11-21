import React, { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Deces } from '../types';
import { DecesCard } from './DecesCard';
import { DecesDetail } from './DecesDetail';

export const SearchPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Deces[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedDeces, setSelectedDeces] = useState<Deces | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      // Search by name (case-insensitive search using Firebase)
      const q = query(
        collection(db, 'deces'),
        orderBy('nom'),
        orderBy('dateDeces', 'desc')
      );

      const snapshot = await getDocs(q);
      const allData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dateDeces: doc.data().dateDeces.toDate(),
        creeLe: doc.data().creeLe.toDate()
      })) as Deces[];

      // Filter locally for case-insensitive search
      const filtered = allData.filter(deces =>
        deces.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );

      setResults(filtered);
    } catch (error) {
      console.error('Error searching:', error);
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
            Recherche
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-arabic">
            بحث
          </p>
        </div>

        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par nom / ابحث بالاسم"
              className="w-full pl-12 pr-4 py-4 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-lg"
            />
            <button
              type="submit"
              disabled={loading || !searchTerm.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-primary dark:bg-gold text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Recherche...' : 'Rechercher'}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
          </div>
        ) : searched ? (
          results.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
              <SearchIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" />
              <h3 className="text-xl text-gray-700 dark:text-gray-300 mb-2">
                Aucun résultat trouvé
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Essayez avec un autre nom
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-4 text-gray-700 dark:text-gray-300">
                <span className="text-primary dark:text-gold">{results.length}</span> résultat(s) trouvé(s)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((deces) => (
                  <DecesCard
                    key={deces.id}
                    deces={deces}
                    onClick={() => setSelectedDeces(deces)}
                  />
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
            <SearchIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" />
            <h3 className="text-xl text-gray-700 dark:text-gray-300 mb-2">
              Rechercher un défunt
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Entrez un nom pour commencer la recherche
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
