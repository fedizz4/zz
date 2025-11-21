import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../firebase/config';
import { ArrowLeft, Users, Plus, Edit, Trash2, Shield, UserPlus, X, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface User {
  id: string;
  uid: string;
  email: string;
  role: 'admin' | 'ajouteur';
  active: boolean;
  createdAt: Timestamp;
}

interface AdminDashboardProps {
  onBack: () => void;
  darkMode: boolean;
}

export default function AdminDashboard({ onBack, darkMode }: AdminDashboardProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    role: 'ajouteur' as 'admin' | 'ajouteur'
  });
  const [addingUser, setAddingUser] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as User));
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('خطأ في تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newUser.email || !newUser.password) {
      toast.error('الرجاء ملء جميع الحقول');
      return;
    }

    if (newUser.password.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    setAddingUser(true);

    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, newUser.email, newUser.password);
      
      // Add user to Firestore
      await addDoc(collection(db, 'users'), {
        uid: userCredential.user.uid,
        email: newUser.email,
        role: newUser.role,
        active: true,
        createdAt: Timestamp.now()
      });

      toast.success('تم إضافة المستخدم بنجاح');
      setShowAddUser(false);
      setNewUser({ email: '', password: '', role: 'ajouteur' });
      loadUsers();
    } catch (error: any) {
      console.error('Error adding user:', error);
      let errorMessage = 'خطأ في إضافة المستخدم';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'البريد الإلكتروني مستخدم بالفعل';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'البريد الإلكتروني غير صالح';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'كلمة المرور ضعيفة جداً';
      }
      toast.error(errorMessage);
    } finally {
      setAddingUser(false);
    }
  };

  const toggleUserActive = async (userId: string, currentActive: boolean) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        active: !currentActive
      });
      toast.success(currentActive ? 'تم تعطيل المستخدم' : 'تم تفعيل المستخدم');
      loadUsers();
    } catch (error) {
      console.error('Error toggling user:', error);
      toast.error('خطأ في تحديث حالة المستخدم');
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'users', userId));
      toast.success('تم حذف المستخدم بنجاح');
      loadUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('خطأ في حذف المستخدم');
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`sticky top-0 z-50 ${darkMode ? 'bg-blue-900' : 'bg-blue-900'} text-white shadow-lg`}>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-lg" dir="rtl">لوحة التحكم</h1>
          </div>
          <button
            onClick={() => setShowAddUser(true)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-blue-900 rounded-lg transition-colors"
          >
            <UserPlus className="w-5 h-5" />
            <span dir="rtl">إضافة مستخدم</span>
          </button>
        </div>
      </header>

      <div className="p-4">
        {/* Users List */}
        <div className="mb-6">
          <h2 className={`text-xl mb-4 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`} dir="rtl">
            <Users className="w-6 h-6" />
            المستخدمون ({users.length})
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
            </div>
          ) : users.length === 0 ? (
            <div className={`text-center py-12 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md`}>
              <Users className={`w-16 h-16 ${darkMode ? 'text-gray-600' : 'text-gray-300'} mx-auto mb-4`} />
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`} dir="rtl">
                لا يوجد مستخدمون
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map(user => (
                <div
                  key={user.id}
                  className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 flex items-center justify-between`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`p-3 ${user.role === 'admin' ? 'bg-amber-400/10' : 'bg-blue-900/10'} rounded-full flex-shrink-0`}>
                      <Shield className={`w-6 h-6 ${user.role === 'admin' ? 'text-amber-400' : 'text-blue-500'}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className={`${darkMode ? 'text-white' : 'text-gray-900'} truncate`}>{user.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          user.role === 'admin' 
                            ? 'bg-amber-400/20 text-amber-400' 
                            : 'bg-blue-500/20 text-blue-500'
                        }`} dir="rtl">
                          {user.role === 'admin' ? 'مسؤول' : 'مضيف'}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          user.active 
                            ? 'bg-green-500/20 text-green-500' 
                            : 'bg-red-500/20 text-red-500'
                        }`} dir="rtl">
                          {user.active ? 'نشط' : 'معطل'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggleUserActive(user.id, user.active)}
                      className={`p-2 ${user.active ? 'text-red-500 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'} rounded-lg transition-colors`}
                      title={user.active ? 'تعطيل' : 'تفعيل'}
                    >
                      {user.active ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => deleteUser(user.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-2xl w-full max-w-md p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-xl ${darkMode ? 'text-white' : 'text-gray-900'}`} dir="rtl">إضافة مستخدم جديد</h3>
              <button
                onClick={() => setShowAddUser(false)}
                className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-lg transition-colors`}
              >
                <X className={`w-6 h-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                  required
                  dir="ltr"
                  className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
                  placeholder="exemple@email.com"
                />
              </div>

              <div>
                <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                  required
                  minLength={6}
                  dir="ltr"
                  className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
                  placeholder="••••••••"
                />
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} dir="rtl">
                  6 أحرف على الأقل
                </p>
              </div>

              <div>
                <label className={`block text-sm mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} dir="rtl">
                  الصلاحية
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value as 'admin' | 'ajouteur' }))}
                  className={`w-full ${darkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-gray-50 text-gray-900 border-gray-300'} border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400`}
                  dir="rtl"
                >
                  <option value="ajouteur">مضيف</option>
                  <option value="admin">مسؤول</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={addingUser}
                className="w-full bg-amber-400 hover:bg-amber-500 text-blue-900 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingUser ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-900"></div>
                    <span dir="rtl">جارٍ الإضافة...</span>
                  </div>
                ) : (
                  <span dir="rtl">إضافة المستخدم</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
