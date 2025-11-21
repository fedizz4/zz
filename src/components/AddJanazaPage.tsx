import React, { useState } from 'react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Upload, X, Camera, CheckCircle } from 'lucide-react';

export const AddJanazaPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  
  const [formData, setFormData] = useState({
    nom: '',
    age: '',
    dateDeces: new Date().toISOString().split('T')[0],
    lieuJanaza: '',
    heureJanaza: '',
    lieuEnterrement: '',
    proches: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let photoUrl = '';
      
      // Upload photo if provided
      if (photoFile && currentUser) {
        const photoRef = ref(storage, `deces/${Date.now()}_${photoFile.name}`);
        await uploadBytes(photoRef, photoFile);
        photoUrl = await getDownloadURL(photoRef);
      }

      // Parse proches (comma-separated)
      const prochesArray = formData.proches
        .split(',')
        .map(p => p.trim())
        .filter(p => p.length > 0);

      // Add to Firestore
      await addDoc(collection(db, 'deces'), {
        nom: formData.nom,
        age: parseInt(formData.age),
        dateDeces: Timestamp.fromDate(new Date(formData.dateDeces)),
        lieuJanaza: formData.lieuJanaza,
        heureJanaza: formData.heureJanaza,
        lieuEnterrement: formData.lieuEnterrement,
        proches: prochesArray,
        photo: photoUrl,
        creePar: currentUser?.uid || '',
        creeLe: Timestamp.now()
      });

      setSuccess(true);
      
      // Reset form
      setFormData({
        nom: '',
        age: '',
        dateDeces: new Date().toISOString().split('T')[0],
        lieuJanaza: '',
        heureJanaza: '',
        lieuEnterrement: '',
        proches: ''
      });
      setPhotoFile(null);
      setPhotoPreview('');

      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error adding janaza:', error);
      alert('Erreur lors de l\'ajout de la janaza');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="mb-6">
          <h2 className="text-2xl text-gray-800 dark:text-white mb-1">
            Ajouter une Janaza
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-arabic">
            إضافة جنازة
          </p>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-center gap-3 text-green-700 dark:text-green-400">
            <CheckCircle className="w-5 h-5" />
            <span>Janaza ajoutée avec succès</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 space-y-6">
          {/* Photo Upload */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Photo (optionnelle)
            </label>
            {photoPreview ? (
              <div className="relative inline-block">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <label className="block w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-primary dark:hover:border-gold transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <Camera className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400">
                  Cliquez pour ajouter une photo
                </p>
              </label>
            )}
          </div>

          {/* Nom */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Nom complet *
            </label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Nom et prénom du défunt"
            />
          </div>

          {/* Age */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Âge *
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleInputChange}
              required
              min="0"
              max="150"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Âge"
            />
          </div>

          {/* Date Deces */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Date du décès *
            </label>
            <input
              type="date"
              name="dateDeces"
              value={formData.dateDeces}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Lieu Janaza */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Lieu de la Janaza *
            </label>
            <input
              type="text"
              name="lieuJanaza"
              value={formData.lieuJanaza}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Ex: Mosquée El-Feth, Zarzis"
            />
          </div>

          {/* Heure Janaza */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Heure de la Janaza *
            </label>
            <input
              type="time"
              name="heureJanaza"
              value={formData.heureJanaza}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Lieu Enterrement */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Lieu d'enterrement *
            </label>
            <input
              type="text"
              name="lieuEnterrement"
              value={formData.lieuEnterrement}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Ex: Cimetière de Zarzis"
            />
          </div>

          {/* Proches */}
          <div>
            <label className="block mb-2 text-gray-700 dark:text-gray-300">
              Proches (séparés par des virgules)
            </label>
            <textarea
              name="proches"
              value={formData.proches}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Ex: Ahmed Ben Ali, Fatma Ben Mohamed, ..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary dark:bg-gold text-white py-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                <span>Ajout en cours...</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                <span>Ajouter la Janaza</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
