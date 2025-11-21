import React from 'react';
import { Home, Search, Archive, Plus, Users, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, currentPage, onNavigate }) => {
  const { userProfile } = useAuth();

  const menuItems = [
    { id: 'home', label: 'Accueil', labelAr: 'الرئيسية', icon: Home, roles: ['admin', 'ajouteur', 'visiteur'] },
    { id: 'search', label: 'Recherche', labelAr: 'بحث', icon: Search, roles: ['admin', 'ajouteur', 'visiteur'] },
    { id: 'archive', label: 'Archive', labelAr: 'الأرشيف', icon: Archive, roles: ['admin', 'ajouteur', 'visiteur'] },
    { id: 'add', label: 'Ajouter Janaza', labelAr: 'إضافة جنازة', icon: Plus, roles: ['admin', 'ajouteur'] },
    { id: 'users', label: 'Gestion Utilisateurs', labelAr: 'إدارة المستخدمين', icon: Users, roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => 
    userProfile && item.roles.includes(userProfile.role)
  );

  const handleNavigate = (page: string) => {
    onNavigate(page);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white dark:bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl text-gray-800 dark:text-white">Menu</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {filteredMenuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 p-4 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-primary text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <div className="flex-1 text-left">
                    <div>{item.label}</div>
                    <div className="text-sm opacity-80 font-arabic">{item.labelAr}</div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
};
