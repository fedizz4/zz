import React from 'react';
import { Moon, LogOut, Menu, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { logout, userProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="bg-primary dark:bg-gray-900 text-white shadow-lg sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={onMenuClick}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-3">
            <Moon className="w-8 h-8 text-gold" />
            <div className="text-center">
              <h1 className="text-lg">Zarzis Taâzi</h1>
              <p className="text-sm text-gold font-arabic">تعزية جرجيس</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title={isDark ? 'Mode clair' : 'Mode sombre'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={logout}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Déconnexion"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {userProfile && (
          <div className="mt-2 text-center text-sm text-gold">
            {userProfile.email} • {userProfile.role === 'admin' ? 'Administrateur' : userProfile.role === 'ajouteur' ? 'Ajouteur' : 'Visiteur'}
          </div>
        )}
      </div>
    </header>
  );
};
