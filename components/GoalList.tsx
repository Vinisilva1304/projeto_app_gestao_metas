import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import * as api from '../services/mockApi';
import { Goal, GoalCreate } from '../types';
import GoalCard from './GoalCard';
import Loader from './Loader';
import Modal from './Modal';
import GoalForm from './GoalForm';
import { PlusIcon, TargetIcon } from './icons';

interface GoalListProps {
  isModalOpen: boolean;
  onOpenModal: (data?: Partial<GoalCreate>) => void;
  onCloseModal: () => void;
  initialData?: Partial<GoalCreate>;
}

const GoalList: React.FC<GoalListProps> = ({ isModalOpen, onOpenModal, onCloseModal, initialData }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  const fetchGoals = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const data = await api.fetchGoals(token);
      setGoals(data.sort((a, b) => (a.is_completed ? 1 : -1) - (b.is_completed ? 1 : -1) || new Date(b.start_date).getTime() - new Date(a.start_date).getTime()));
    } catch (err) {
      setError('Falha ao buscar metas.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleGoalCreated = (newGoal: Goal) => {
    setGoals(prev => [newGoal, ...prev]);
    onCloseModal();
  };

  const handleGoalUpdated = (updatedGoal: Goal) => {
    setGoals(prev => prev.map(g => (g.id === updatedGoal.id ? updatedGoal : g))
        .sort((a, b) => (a.is_completed ? 1 : -1) - (b.is_completed ? 1 : -1) || new Date(b.start_date).getTime() - new Date(a.start_date).getTime()));
  };

  const handleGoalDeleted = (goalId: number) => {
    setGoals(prev => prev.filter(g => g.id !== goalId));
  };
  
  return (
    <section className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
            <TargetIcon className="h-7 w-7 text-cyan-400" />
            <h2 className="text-2xl font-bold text-white">Minhas Metas</h2>
        </div>
        <button
          onClick={() => onOpenModal()}
          className="flex items-center gap-2 bg-cyan-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-cyan-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          <span className="hidden sm:inline">Nova Meta</span>
        </button>
      </div>

      {isLoading && <Loader />}
      {error && <p className="text-red-400 text-center">{error}</p>}
      {!isLoading && !error && goals.length === 0 && (
        <div className="text-center py-10 border-2 border-dashed border-slate-700 rounded-lg">
          <TargetIcon className="mx-auto h-12 w-12 text-slate-600" />
          <h3 className="mt-2 text-lg font-medium text-white">Nenhuma meta ainda</h3>
          <p className="mt-1 text-sm text-slate-400">Clique em 'Nova Meta' ou use o Assistente IA para começar.</p>
        </div>
      )}

      <div className="space-y-4">
        {goals.map(goal => (
          <GoalCard key={goal.id} goal={goal} onUpdate={handleGoalUpdated} onDelete={handleGoalDeleted} />
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={onCloseModal} title={initialData?.title ? "Criar Meta a partir de Sugestão" : "Criar Nova Meta"}>
        <GoalForm onGoalCreated={handleGoalCreated} initialData={initialData} />
      </Modal>
    </section>
  );
};

export default GoalList;