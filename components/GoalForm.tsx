import React, { useState, FormEvent, useEffect } from 'react';
import { Goal, GoalCreate, GoalUpdate } from '../types';
import * as api from '../services/mockApi';
import { useAuth } from '../hooks/useAuth';

interface GoalFormProps {
  existingGoal?: Goal;
  initialData?: Partial<GoalCreate>;
  onGoalCreated?: (newGoal: Goal) => void;
  onGoalUpdated?: (updatedGoal: Goal) => void;
}

const GoalForm: React.FC<GoalFormProps> = ({ existingGoal, initialData, onGoalCreated, onGoalUpdated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pessoal');
  const [dueDate, setDueDate] = useState('');
  const [reminder, setReminder] = useState<'none' | '1day' | '3days' | '1week'>('none');
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    const data = existingGoal || initialData;
    if (data) {
        setTitle(data.title || '');
        setDescription(data.description || '');
        setCategory(data.category || 'Pessoal');
        setDueDate(data.due_date || '');
        setReminder(data.reminder || 'none');
        if('is_completed' in data) {
            setIsCompleted(data.is_completed || false);
        }
    }
  }, [existingGoal, initialData]);


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Erro de autenticação.");
      return;
    }
    setIsLoading(true);
    setError('');

    try {
      if (existingGoal) {
        const goalUpdate: GoalUpdate = { title, description, category, due_date: dueDate, reminder, is_completed: isCompleted };
        const updatedGoal = await api.updateGoal(token, existingGoal.id, goalUpdate);
        if (onGoalUpdated) onGoalUpdated(updatedGoal);
      } else {
        const goalCreate: GoalCreate = { title, description, category, due_date: dueDate, reminder };
        const newGoal = await api.createGoal(token, goalCreate);
        if (onGoalCreated) onGoalCreated(newGoal);
      }
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-1">Título</label>
        <input id="title" type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1">Descrição</label>
        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-1">Categoria</label>
          <input id="category" type="text" value={category} onChange={e => setCategory(e.target.value)} required className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
        </div>
        <div className="flex-1">
          <label htmlFor="due_date" className="block text-sm font-medium text-slate-300 mb-1">Data de Vencimento</label>
          <input id="due_date" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
        </div>
      </div>
       <div>
        <label htmlFor="reminder" className="block text-sm font-medium text-slate-300 mb-1">Lembrete</label>
        <select id="reminder" value={reminder} onChange={e => setReminder(e.target.value as any)} required className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
            <option value="none">Nenhum</option>
            <option value="1day">1 dia antes</option>
            <option value="3days">3 dias antes</option>
            <option value="1week">1 semana antes</option>
        </select>
       </div>
       {existingGoal && (
        <div className="flex items-center">
            <input id="is_completed" type="checkbox" checked={isCompleted} onChange={e => setIsCompleted(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"/>
            <label htmlFor="is_completed" className="ml-2 block text-sm text-slate-300">Marcar como concluída</label>
        </div>
       )}

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex justify-end pt-4">
        <button type="submit" disabled={isLoading} className="bg-cyan-600 text-white font-bold py-2 px-4 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 transition-colors disabled:bg-slate-600">
          {isLoading ? 'Salvando...' : (existingGoal ? 'Atualizar Meta' : 'Criar Meta')}
        </button>
      </div>
    </form>
  );
};

export default GoalForm;