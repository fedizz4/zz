import { useState } from 'react';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { ArrowLeft, Camera, X, Plus } from 'lucide-react';
import { UserData } from '../App';
import { toast } from 'sonner@2.0.3';

interface AddJanazaScreenProps {
  userData: UserData;
  onBack: () => void;
  darkMode: boolean;
}

export default function AddJanazaScreen({ userData, onBack, darkMode }: AddJanazaScreenProps) {
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nom: '',
    age: '',
    dateDeces: new Date().toISOString().split('T')[0],
    lieuJanaza: '',
    heureJanaza: '',
    lieuEnterrement: '',
    proches: ['']
  });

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
    setPhotoPreview(null);
  };

  const addProcheField = () => {
    setFormData(prev => ({
      ...prev,
      proches: [...prev.proches, '']
    }));
  };

  const removeProcheField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      proches: prev.proches.filter((_, i) => i !== index)
    }));
  };

  const updateProche = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      proches: prev.proches.map((p, i) => i === index ? value : p)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nom || !formData.age || !formData.lieuJanaza || !formData.heureJanaza || !formData.lieuEnterrement) {
      toast.error('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);

    try {
      let photoURL = '';
      
      // Upload photo if exists
      if (photoFile) {
        const storageRef = ref(storage, `deces/${Date.now()}_${photoFile.name}`);
        await uploadBytes(storageRef, photoFile);
        photoURL = await getDownloadURL(storageRef);
      }

      // Create deces document
      const decesData = {
        nom: formData.nom,
        age: parseInt(formData.age),
        dateDeces: Timestamp.fromDate(new Date(formData.dateDeces)),
        lieuJanaza: formData.lieuJanaza,
        heureJanaza: formData.heureJanaza,
        lieuEnterrement: formData.lieuEnterrement,
        proches: formData.proches.filter(p => p.trim() !== ''),
        photo: photoURL,
        creePar: userData.uid,
        creeLe: Timestamp.now()
      };

      await addDoc(collection(db, 'deces'), decesData);
      
      toast.success('تم إضافة الجنازة بنجاح');
      onBack();
    } catch (error) {
      console.error('Error adding janaza:', error);
      toast.error('خطأ في إضافة الجنازة');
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
          <h1 className="text-lg" dir="rtl">إضافة جنازة</h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Photo Upload */}
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4`}>
          <label className={`block text-sm mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
            صورة المتوفى (اختياري)
          </label>
          
          {photoPreview ? (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-200">
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={removePhoto}
                className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <label className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed ${darkMode ? 'border-gray-700 hover:border-gray-600' : 'border-gray-300 hover:border-gray-400'} rounded-lg cursor-pointer transition-colors`}>
              <Camera className={`w-12 h-12 ${darkMode ? 'text-gray-600' : 'text-gray-400'} mb-2`} />
              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} dir="rtl">
                انقر لإضافة صورة
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Basic Info */}
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 space-y-4`}>
          <div>
            <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              الاسم الكامل *
            </label>
            <input
              type="text"
              value={formData.nom}
              onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
              required
              dir="rtl"
              className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
              placeholder="أدخل الاسم الكامل"
            />
          </div>

          <div>
            <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              العمر *
            </label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
              required
              min="0"
              max="150"
              className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
              placeholder="أدخل العمر"
            />
          </div>

          <div>
            <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              تاريخ الوفاة *
            </label>
            <input
              type="date"
              value={formData.dateDeces}
              onChange={(e) => setFormData(prev => ({ ...prev, dateDeces: e.target.value }))}
              required
              className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
            />
          </div>
        </div>

        {/* Janaza Info */}
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 space-y-4`}>
          <div>
            <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              مكان الجنازة *
            </label>
            <input
              type="text"
              value={formData.lieuJanaza}
              onChange={(e) => setFormData(prev => ({ ...prev, lieuJanaza: e.target.value }))}
              required
              dir="rtl"
              className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
              placeholder="مثال: مسجد النور، حي..."
            />
          </div>

          <div>
            <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              وقت الجنازة *
            </label>
            <input
              type="text"
              value={formData.heureJanaza}
              onChange={(e) => setFormData(prev => ({ ...prev, heureJanaza: e.target.value }))}
              required
              dir="rtl"
              className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
              placeholder="مثال: بعد صلاة العصر"
            />
          </div>

          <div>
            <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              مكان الدفن *
            </label>
            <input
              type="text"
              value={formData.lieuEnterrement}
              onChange={(e) => setFormData(prev => ({ ...prev, lieuEnterrement: e.target.value }))}
              required
              dir="rtl"
              className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
              placeholder="مثال: مقبرة..."
            />
          </div>
        </div>

        {/* Family Members */}
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 space-y-4`}>
          <div className="flex items-center justify-between">
            <label className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
              الأقارب
            </label>
            <button
              type="button"
              onClick={addProcheField}
              className="flex items-center gap-2 px-3 py-1.5 bg-amber-400 hover:bg-amber-500 text-blue-900 rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span dir="rtl">إضافة</span>
            </button>
          </div>

          {formData.proches.map((proche, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                value={proche}
                onChange={(e) => updateProche(index, e.target.value)}
                dir="rtl"
                className={`flex-1 ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
                placeholder="اسم القريب"
              />
              {formData.proches.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeProcheField(index)}
                  className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-400 hover:bg-amber-500 text-blue-900 py-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-900"></div>
              <span dir="rtl">جارٍ الإضافة...</span>
            </div>
          ) : (
            <span dir="rtl">إضافة الجنازة</span>
          )}
        </button>
      </form>
    </div>
  );
}
