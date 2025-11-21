import React from 'react';
import { ArrowLeft, Calendar, MapPin, Clock, Users, User, Share2 } from 'lucide-react';
import { Deces } from '../types';

interface DecesDetailProps {
  deces: Deces;
  onBack: () => void;
}

export const DecesDetail: React.FC<DecesDetailProps> = ({ deces, onBack }) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleShare = async () => {
    const text = `إنا لله وإنا إليه راجعون\n\n${deces.nom} - ${deces.age} ans\nJanaza: ${deces.lieuJanaza} à ${deces.heureJanaza}\nEnterrement: ${deces.lieuEnterrement}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Zarzis Taâzi',
          text: text
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(text);
      alert('Copié dans le presse-papiers');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-primary dark:text-gold hover:opacity-80 transition-opacity"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Retour</span>
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-primary dark:bg-gold text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            <Share2 className="w-4 h-4" />
            <span>Partager</span>
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden">
          {deces.photo && (
            <div className="h-80 bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <img
                src={deces.photo}
                alt={deces.nom}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6">
            <div className="text-center mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
              <div className="inline-block bg-primary/10 dark:bg-gold/10 text-primary dark:text-gold px-4 py-2 rounded-full mb-4">
                <p className="text-lg font-arabic">إنا لله وإنا إليه راجعون</p>
              </div>
              <h1 className="text-3xl text-gray-800 dark:text-white mb-2">
                {deces.nom}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                {deces.age} ans
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5">
                <div className="flex items-start gap-3 mb-4">
                  <Calendar className="w-6 h-6 text-primary dark:text-gold flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-gray-700 dark:text-gray-300 mb-1">
                      Date du décès
                    </h3>
                    <p className="text-lg text-gray-900 dark:text-white">
                      {formatDate(deces.dateDeces)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5">
                <div className="flex items-start gap-3 mb-4">
                  <MapPin className="w-6 h-6 text-primary dark:text-gold flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-gray-700 dark:text-gray-300 mb-1">
                      Lieu de la Janaza
                    </h3>
                    <p className="text-lg text-gray-900 dark:text-white">
                      {deces.lieuJanaza}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5">
                <div className="flex items-start gap-3 mb-4">
                  <Clock className="w-6 h-6 text-primary dark:text-gold flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-gray-700 dark:text-gray-300 mb-1">
                      Heure de la Janaza
                    </h3>
                    <p className="text-lg text-gray-900 dark:text-white">
                      {deces.heureJanaza}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5">
                <div className="flex items-start gap-3 mb-4">
                  <MapPin className="w-6 h-6 text-primary dark:text-gold flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-gray-700 dark:text-gray-300 mb-1">
                      Lieu d'enterrement
                    </h3>
                    <p className="text-lg text-gray-900 dark:text-white">
                      {deces.lieuEnterrement}
                    </p>
                  </div>
                </div>
              </div>

              {deces.proches.length > 0 && (
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-5">
                  <div className="flex items-start gap-3">
                    <Users className="w-6 h-6 text-primary dark:text-gold flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <h3 className="text-gray-700 dark:text-gray-300 mb-3">
                        Proches du défunt
                      </h3>
                      <div className="space-y-2">
                        {deces.proches.map((proche, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 text-gray-900 dark:text-white"
                          >
                            <User className="w-4 h-4 text-gray-400" />
                            <span>{proche}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center">
              <p className="text-2xl text-gold font-arabic mb-2">
                اللهم اغفر له وارحمه
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                Qu'Allah lui accorde Sa miséricorde
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
