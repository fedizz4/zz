import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/config';
import { Moon, Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useLanguage } from '../contexts/LanguageContext';

interface LoginScreenProps {
  onBack: () => void;
}

export default function LoginScreen({ onBack }: LoginScreenProps) {
  const { language, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success(t('loginSuccess'));
    } catch (err: any) {
      let errorMessage = t('loginError');
      if (err.code === 'auth/invalid-credential') {
        errorMessage = t('invalidCredentials');
      } else if (err.code === 'auth/user-not-found') {
        errorMessage = t('userNotFound');
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = t('wrongPassword');
      }
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 flex flex-col items-center justify-center p-6">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="absolute top-4 left-4 p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
      >
        <ArrowLeft className="w-6 h-6" />
      </button>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-400/10 rounded-full mb-4">
            <Moon className="w-10 h-10 text-amber-400" strokeWidth={1.5} />
          </div>
          <h1 className="text-white text-2xl mb-2">{t('appName')}</h1>
          <h2 className="text-amber-300 text-xl" dir="rtl">{t('appNameAr')}</h2>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-blue-100 text-sm mb-2" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                {t('email')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-300" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/10 border border-white/30 rounded-lg px-10 py-3 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="exemple@email.com"
                  required
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-blue-100 text-sm mb-2" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                {t('password')}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-300" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/10 border border-white/30 rounded-lg px-10 py-3 text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="••••••••"
                  required
                  dir="ltr"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-300" />
                <p className="text-red-200 text-sm" dir={language === 'ar' ? 'rtl' : 'ltr'}>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-400 hover:bg-amber-500 text-blue-900 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-900"></div>
                  <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('loggingIn')}</span>
                </div>
              ) : (
                <span dir={language === 'ar' ? 'rtl' : 'ltr'}>{t('login')}</span>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-blue-300 text-sm mt-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          {t('contactAdmin')}
        </p>
      </div>
    </div>
  );
}