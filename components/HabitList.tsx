import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import * as api from '../services/mockApi';
import { Habit, HabitCreate } from '../types';
import HabitCard from './HabitCard';
import Loader from './Loader';
import Modal from './Modal';
import HabitForm from './HabitForm';
import { PlusIcon, RepeatIcon } from './icons';

interface HabitListProps {
  isModalOpen: boolean;
  onOpenModal: (data?: Partial<HabitCreate>) => void;
  onCloseModal: () => void;
  initialData?: Partial<HabitCreate>;
}

const HabitList: React.FC<HabitListProps> = ({ isModalOpen, onOpenModal, onCloseModal, initialData }) => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  const fetchHabits = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const data = await api.fetchHabits(token);
      setHabits(data.sort((a, b) => (a.is_active === b.is_active) ? 0 : a.is_active ? -1 : 1));
    } catch (err) {
      setError('Falha ao buscar hábitos.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const handleHabitCreated = (newHabit: Habit) => {
    setHabits(prev => [newHabit, ...prev]);
    onCloseModal();
  };

  const handleHabitUpdated = (updatedHabit: Habit) => {
    setHabits(prev => prev.map(h => (h.id === updatedHabit.id ? updatedHabit : h))
        .sort((a, b) => (a.is_active === b.is_active) ? 0 : a.is_active ? -1 : 1));
  };

  const handleHabitDeleted = (habitId: number) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
  };

  return (
    <section className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <RepeatIcon className="h-7 w-7 text-cyan-400" />
          <h2 className="text-2xl font-bold text-white">Meus Hábitos</h2>
        </div>
        <button
          onClick={() => onOpenModal()}
          className="flex items-center gap-2 bg-cyan-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-cyan-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          <span className="hidden sm:inline">Novo Hábito</span>
        </button>
      </div>

      {isLoading && <Loader />}
      {error && <p className="text-red-400 text-center">{error}</p>}
      {!isLoading && !error && habits.length === 0 && (
        <div className="text-center py-10 border-2 border-dashed border-slate-700 rounded-lg">
          <RepeatIcon className="mx-auto h-12 w-12 text-slate-600" />
          <h3 className="mt-2 text-lg font-medium text-white">Nenhum hábito ainda</h3>
          <p className="mt-1 text-sm text-slate-400">Vamos construir alguns bons hábitos juntos!</p>
        </div>
      )}

      <div className="space-y-4">
        {habits.map(habit => (
          <HabitCard key={habit.id} habit={habit} onUpdate={handleHabitUpdated} onDelete={handleHabitDeleted} />
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={onCloseModal} title={initialData?.title ? "Criar Hábito a partir de Sugestão" : "Criar Novo Hábito"}>
        <HabitForm onHabitCreated={handleHabitCreated} initialData={initialData} />
      </Modal>
    </section>
  );
};

export default HabitList;