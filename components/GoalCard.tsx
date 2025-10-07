import React, { useState } from 'react';
import { Goal, GoalUpdate } from '../types';
import { EditIcon, TrashIcon, PlusIcon, CheckCircleIcon, BellIcon, ChartBarIcon } from './icons';
import * as api from '../services/mockApi';
import { useAuth } from '../hooks/useAuth';
import Modal from './Modal';
import GoalForm from './GoalForm';
import ProgressForm from './ProgressForm';
import GoalDetailModal from './GoalDetailModal';

interface GoalCardProps {
  goal: Goal;
  onUpdate: (updatedGoal: Goal) => void;
  onDelete: (goalId: number) => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, onUpdate, onDelete }) => {
  const { token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingProgress, setIsAddingProgress] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (token && window.confirm(`Tem certeza que deseja excluir "${goal.title}"?`)) {
      try {
        await api.deleteGoal(token, goal.id);
        onDelete(goal.id);
      } catch (error) {
        console.error("Falha ao excluir meta:", error);
      }
    }
  };

  const handleUpdate = (updatedGoal: Goal) => {
    onUpdate(updatedGoal);
    setIsEditing(false);
  };
  
  const handleToggleComplete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if(!token) return;
    const updatedData: GoalUpdate = { is_completed: !goal.is_completed };
    try {
      const updatedGoal = await api.updateGoal(token, goal.id, updatedData);
      onUpdate(updatedGoal);
    } catch (error) {
        console.error("Falha ao atualizar status da meta", error);
    }
  }

  const daysLeft = Math.ceil((new Date(goal.due_date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
  const totalProgress = goal.progress_records.reduce((sum, record) => sum + record.value, 0);

  const isReminderActive = () => {
      if(goal.is_completed || goal.reminder === 'none') return false;
      if(goal.reminder === '1day' && daysLeft <= 1) return true;
      if(goal.reminder === '3days' && daysLeft <= 3) return true;
      if(goal.reminder === '1week' && daysLeft <= 7) return true;
      return false;
  }
  
  return (
    <>
    <div 
        className={`bg-slate-700/50 p-4 rounded-lg border border-slate-600 transition-all duration-200 cursor-pointer hover:border-cyan-500/50 hover:bg-slate-700 ${goal.is_completed ? 'opacity-60' : ''}`}
        onClick={() => setIsDetailOpen(true)}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <h3 className="font-bold text-lg text-white">{goal.title}</h3>
          <p className="text-sm text-slate-400 line-clamp-2">{goal.description}</p>
          <div className="flex items-center gap-2 mt-2 text-xs">
            <span className="bg-slate-600 px-2 py-1 rounded-full">{goal.category}</span>
            <span className={`flex items-center gap-1 px-2 py-1 rounded-full ${isReminderActive() ? 'bg-yellow-500/20 text-yellow-300' : 'text-slate-400'}`}>
              {goal.reminder !== 'none' && <BellIcon className="w-3 h-3"/>}
              <span>
                {daysLeft < 0 ? 'Vencida' : `Vence em ${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'}`}
              </span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
            <button onClick={handleToggleComplete} className={`p-2 rounded-full transition-colors ${goal.is_completed ? 'text-green-400 bg-green-900/50' : 'text-slate-400 hover:bg-slate-600'}`} aria-label="Marcar como Concluída"><CheckCircleIcon className="w-6 h-6"/></button>
            <button onClick={(e) => { e.stopPropagation(); setIsAddingProgress(true); }} className="p-2 text-slate-400 hover:text-white hover:bg-slate-600 rounded-full transition-colors" aria-label="Adicionar Progresso"><PlusIcon className="w-5 h-5"/></button>
            <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} className="p-2 text-slate-400 hover:text-white hover:bg-slate-600 rounded-full transition-colors" aria-label="Editar Meta"><EditIcon className="w-5 h-5"/></button>
            <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-600 rounded-full transition-colors" aria-label="Excluir Meta"><TrashIcon className="w-5 h-5"/></button>
        </div>
      </div>
      <div className="mt-4">
        <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-300">Progresso</span>
            <span className="font-semibold text-white">{totalProgress}%</span>
        </div>
        <div className="w-full bg-slate-600 rounded-full h-2.5">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${totalProgress}%` }}></div>
        </div>
      </div>
    </div>
    
    <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title="Editar Meta">
        <GoalForm existingGoal={goal} onGoalUpdated={handleUpdate} />
    </Modal>

    <Modal isOpen={isAddingProgress} onClose={() => setIsAddingProgress(false)} title="Adicionar Progresso">
        <ProgressForm goalId={goal.id} onProgressAdded={onUpdate} closeModal={() => setIsAddingProgress(false)} />
    </Modal>

    <GoalDetailModal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} goal={goal} />

    </>
  );
};

export default GoalCard;