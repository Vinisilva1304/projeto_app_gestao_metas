import React, { useState } from 'react';
import { Habit } from '../types';
import { EditIcon, TrashIcon, CheckCircleIcon, LinkIcon, FireIcon } from './icons';
import * as api from '../services/mockApi';
import { useAuth } from '../hooks/useAuth';
import Modal from './Modal';
import HabitForm from './HabitForm';

interface HabitCardProps {
  habit: Habit;
  onUpdate: (updatedHabit: Habit) => void;
  onDelete: (habitId: number) => void;
}

const calculateStreak = (habit: Habit): number => {
    if (habit.logs.length === 0) return 0;

    const sortedLogs = habit.logs.map(log => new Date(log.date)).sort((a, b) => b.getTime() - a.getTime());
    
    let streak = 0;
    let today = new Date();
    today.setHours(0,0,0,0);
    
    const lastLogDate = new Date(sortedLogs[0]);
    lastLogDate.setHours(0,0,0,0);

    const diffTime = today.getTime() - lastLogDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
        return 0; // Streak broken
    }
    
    streak = (diffDays === 0 || diffDays === 1) ? 1 : 0;
    if(streak === 0) return 0;


    for (let i = 0; i < sortedLogs.length - 1; i++) {
        const currentLog = new Date(sortedLogs[i]);
        currentLog.setHours(0,0,0,0);
        const nextLog = new Date(sortedLogs[i + 1]);
        nextLog.setHours(0,0,0,0);

        const dayDiff = Math.round((currentLog.getTime() - nextLog.getTime()) / (1000 * 60 * 60 * 24));

        if (dayDiff === 1) {
            streak++;
        } else {
            break;
        }
    }
    return streak;
}


const HabitCard: React.FC<HabitCardProps> = ({ habit, onUpdate, onDelete }) => {
  const { token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const today = new Date().toISOString().split('T')[0];
  const isCompletedToday = habit.logs.some(log => log.date === today);
  const streak = habit.frequency === 'daily' ? calculateStreak(habit) : 0;

  const handleDelete = async () => {
    if (token && window.confirm(`Tem certeza que deseja excluir "${habit.title}"?`)) {
      try {
        await api.deleteHabit(token, habit.id);
        onDelete(habit.id);
      } catch (error) {
        console.error("Falha ao excluir hábito:", error);
      }
    }
  };

  const handleLogHabit = async () => {
    if (!token) return;
    try {
      const updatedHabit = await api.logHabit(token, habit.id, {});
      onUpdate(updatedHabit);
    } catch (error) {
      console.error("Falha ao registrar hábito:", error);
    }
  };
  
  const handleUpdate = (updatedHabit: Habit) => {
    onUpdate(updatedHabit);
    setIsEditing(false);
  };
  
  return (
    <>
    <div className={`bg-slate-700/50 p-4 rounded-lg border border-slate-600 flex items-center justify-between transition-all ${!habit.is_active ? 'opacity-50' : ''}`}>
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button 
          onClick={handleLogHabit} 
          className={`p-2 rounded-full transition-colors flex-shrink-0 ${isCompletedToday ? 'text-green-400 bg-green-900/50' : 'text-slate-400 hover:bg-slate-600'}`}
          aria-label={isCompletedToday ? 'Marcar como incompleto' : 'Marcar como completo'}
        >
          <CheckCircleIcon className="w-8 h-8"/>
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-white truncate">{habit.title}</h3>
          <p className="text-sm text-slate-400 truncate">{habit.description}</p>
          {habit.stem && <p className="text-xs text-cyan-400 flex items-center gap-1.5 mt-1"><LinkIcon className="w-3 h-3"/> <span>{habit.stem}</span></p>}
          <div className="flex items-center gap-2 mt-1 text-xs">
            <span className="bg-slate-600 px-2 py-1 rounded-full capitalize">{habit.frequency === 'daily' ? 'Diário' : habit.frequency === 'weekly' ? 'Semanal' : 'Mensal'}</span>
            <span className="bg-slate-600 px-2 py-1 rounded-full">{habit.category}</span>
            {streak > 0 && 
                <span className="flex items-center gap-1 bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full">
                    <FireIcon className="w-3 h-3" />
                    <span>{streak} dia{streak === 1 ? '' : 's'} de sequência</span>
                </span>
            }
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-600 rounded-full transition-colors" aria-label="Editar Hábito"><EditIcon className="w-5 h-5"/></button>
        <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-600 rounded-full transition-colors" aria-label="Excluir Hábito"><TrashIcon className="w-5 h-5"/></button>
      </div>
    </div>
    <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title="Editar Hábito">
        <HabitForm existingHabit={habit} onHabitUpdated={handleUpdate} />
    </Modal>
    </>
  );
};

export default HabitCard;