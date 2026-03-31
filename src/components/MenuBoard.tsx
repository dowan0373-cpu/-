import React, { useEffect, useState } from 'react';
import { db, collection, query, orderBy, onSnapshot, handleFirestoreError, OperationType, addDoc, serverTimestamp, deleteDoc, doc } from '../firebase';
import { MealMenu } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, Plus, Trash2, Coffee, Sun, Moon, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

const MenuBoard: React.FC = () => {
  const [menus, setMenus] = useState<MealMenu[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMenu, setNewMenu] = useState<Partial<MealMenu>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    breakfast: [],
    lunch: [],
    dinner: []
  });

  useEffect(() => {
    const start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
    const end = format(endOfMonth(currentDate), 'yyyy-MM-dd');
    
    const q = query(
      collection(db, 'menus'),
      orderBy('date', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const menusData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MealMenu[];
      setMenus(menusData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'menus');
    });

    return () => unsubscribe();
  }, [currentDate]);

  const handleAddMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenu.date) return;
    try {
      await addDoc(collection(db, 'menus'), newMenu);
      setShowAddForm(false);
      setNewMenu({ date: format(new Date(), 'yyyy-MM-dd'), breakfast: [], lunch: [], dinner: [] });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'menus');
    }
  };

  const handleDeleteMenu = async (id: string) => {
    if (!window.confirm('삭제하시겠습니까?')) return;
    try {
      await deleteDoc(doc(db, 'menus', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `menus/${id}`);
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  return (
    <div className="flex-1 p-10 bg-white min-h-screen">
      <div className="flex justify-between items-center mb-12 border-b-2 border-gray-100 pb-8">
        <h1 className="text-4xl font-black text-gray-900 tracking-tighter flex items-center">
          <CalendarIcon className="mr-4 text-[#003366]" size={40} />
          월간 식당 메뉴
        </h1>
        <div className="flex items-center space-x-6">
          <div className="flex items-center bg-gray-50 rounded-2xl p-1 shadow-inner border border-gray-100">
            <button 
              onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
              className="p-3 rounded-xl hover:bg-white hover:shadow-md transition-all text-[#003366]"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="px-8 text-xl font-black text-[#003366] tracking-tighter">
              {format(currentDate, 'yyyy년 MM월')}
            </span>
            <button 
              onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
              className="p-3 rounded-xl hover:bg-white hover:shadow-md transition-all text-[#003366]"
            >
              <ChevronRight size={24} />
            </button>
          </div>
          {profile?.role === 'admin' && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center space-x-2 bg-[#003366] text-white px-8 py-4 rounded-2xl font-black hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl active:scale-95 uppercase tracking-widest text-sm"
            >
              <Plus size={20} />
              <span>메뉴 등록</span>
            </button>
          )}
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddMenu} className="mb-12 p-10 bg-gray-50 rounded-3xl border-2 border-gray-100 shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">날짜</label>
              <input
                type="date"
                value={newMenu.date}
                onChange={(e) => setNewMenu({ ...newMenu, date: e.target.value })}
                className="w-full px-6 py-4 rounded-xl border-2 border-white bg-white focus:border-[#003366] focus:ring-0 transition-all font-bold text-gray-700 shadow-sm"
                required
              />
            </div>
            {['breakfast', 'lunch', 'dinner'].map((meal) => (
              <div key={meal} className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                  {meal === 'breakfast' ? '조식' : meal === 'lunch' ? '중식' : '석식'} (쉼표로 구분)
                </label>
                <input
                  type="text"
                  placeholder="예: 밥, 국, 반찬"
                  onChange={(e) => setNewMenu({ ...newMenu, [meal]: e.target.value.split(',').map(s => s.trim()) })}
                  className="w-full px-6 py-4 rounded-xl border-2 border-white bg-white focus:border-[#003366] focus:ring-0 transition-all font-bold text-gray-700 shadow-sm"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-8 space-x-4">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-8 py-4 rounded-xl font-black text-gray-400 hover:bg-white transition-all text-sm uppercase tracking-widest">취소</button>
            <button type="submit" className="bg-[#003366] text-white px-10 py-4 rounded-xl font-black hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl active:scale-95 text-sm uppercase tracking-widest">저장하기</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {days.map((day) => {
          const menu = menus.find(m => isSameDay(parseISO(m.date), day));
          return (
            <div 
              key={day.toString()} 
              className={cn(
                "p-8 rounded-3xl border-2 transition-all duration-300 group",
                menu ? "bg-white border-gray-100 shadow-md hover:shadow-2xl hover:-translate-y-2" : "bg-gray-50 border-dashed border-gray-200 opacity-50"
              )}
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-gray-400 font-black text-xs uppercase tracking-widest mb-1">{format(day, 'EEEE')}</p>
                  <p className="text-3xl font-black text-gray-900 tracking-tighter">{format(day, 'd일')}</p>
                </div>
                {menu && profile?.role === 'admin' && (
                  <button 
                    onClick={() => handleDeleteMenu(menu.id!)}
                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>

              {menu ? (
                <div className="space-y-8">
                  {[
                    { label: '조식', icon: <Coffee size={18} />, items: menu.breakfast, color: 'text-orange-500 bg-orange-50' },
                    { label: '중식', icon: <Sun size={18} />, items: menu.lunch, color: 'text-yellow-500 bg-yellow-50' },
                    { label: '석식', icon: <Moon size={18} />, items: menu.dinner, color: 'text-blue-500 bg-blue-50' }
                  ].map((meal, i) => (
                    <div key={i} className="space-y-3">
                      <div className={cn("flex items-center space-x-2 px-3 py-1 rounded-full w-fit", meal.color)}>
                        {meal.icon}
                        <span className="text-xs font-black uppercase tracking-widest">{meal.label}</span>
                      </div>
                      <p className="text-gray-600 font-bold leading-relaxed pl-1">
                        {meal.items && meal.items.length > 0 ? meal.items.join(', ') : '메뉴 없음'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 flex flex-col items-center justify-center text-gray-300">
                  <CalendarIcon size={40} className="mb-4 opacity-20" />
                  <p className="text-sm font-black uppercase tracking-widest">등록된 메뉴 없음</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MenuBoard;
