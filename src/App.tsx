import { useState, useEffect } from 'react';
import { auth } from './firebase/config';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase/config';
import { LanguageProvider } from './contexts/LanguageContext';
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import HomeScreen from './components/HomeScreen';
import SearchScreen from './components/SearchScreen';
import ArchiveScreen from './components/ArchiveScreen';
import DetailScreen from './components/DetailScreen';
import AddJanazaScreen from './components/AddJanazaScreen';
import AdminDashboard from './components/AdminDashboard';
import { Toaster } from 'sonner@2.0.3';

export interface UserData {
  uid: string;
  email: string;
  role: 'admin' | 'ajouteur';
  active: boolean;
  createdAt: any;
}

type AppMode = 'splash' | 'visitor' | 'login' | 'authenticated';
type Screen = 'home' | 'search' | 'archive' | 'detail' | 'add' | 'admin';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<AppMode>('splash');
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedDecesId, setSelectedDecesId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data() as UserData;
          if (data.active) {
            setUserData(data);
            setUser(currentUser);
            setMode('authenticated');
          } else {
            setUser(null);
            setUserData(null);
            setMode('splash');
          }
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleViewDeaths = () => {
    setMode('visitor');
    setCurrentScreen('home');
  };

  const handleLogin = () => {
    setMode('login');
  };

  const handleViewDetail = (id: string) => {
    setSelectedDecesId(id);
    setCurrentScreen('detail');
  };

  const handleBack = () => {
    setCurrentScreen('home');
    setSelectedDecesId(null);
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  return (
    <LanguageProvider>
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Toaster position="top-center" />
        
        {mode === 'splash' && (
          <SplashScreen 
            onViewDeaths={handleViewDeaths}
            onLogin={handleLogin}
          />
        )}

        {mode === 'login' && (
          <LoginScreen onBack={() => setMode('splash')} />
        )}

        {(mode === 'visitor' || mode === 'authenticated') && (
          <>
            {currentScreen === 'home' && (
              <HomeScreen 
                userData={userData}
                mode={mode}
                onNavigate={setCurrentScreen}
                onViewDetail={handleViewDetail}
                onBackToSplash={() => setMode('splash')}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode(!darkMode)}
              />
            )}
            
            {currentScreen === 'search' && (
              <SearchScreen
                onBack={handleBack}
                onViewDetail={handleViewDetail}
                darkMode={darkMode}
              />
            )}
            
            {currentScreen === 'archive' && (
              <ArchiveScreen
                onBack={handleBack}
                onViewDetail={handleViewDetail}
                darkMode={darkMode}
              />
            )}
            
            {currentScreen === 'detail' && selectedDecesId && (
              <DetailScreen
                decesId={selectedDecesId}
                onBack={handleBack}
                darkMode={darkMode}
              />
            )}
            
            {currentScreen === 'add' && mode === 'authenticated' && userData && (
              <AddJanazaScreen
                userData={userData}
                onBack={handleBack}
                darkMode={darkMode}
              />
            )}
            
            {currentScreen === 'admin' && mode === 'authenticated' && userData?.role === 'admin' && (
              <AdminDashboard
                onBack={handleBack}
                darkMode={darkMode}
              />
            )}
          </>
        )}
      </div>
    </LanguageProvider>
  );
}