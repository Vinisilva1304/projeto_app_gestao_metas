import React, { useState, FormEvent, useEffect } from 'react';
import { Habit, HabitCreate, HabitUpdate } from '../types';
import * as api from '../services/mockApi';
import { useAuth } from '../hooks/useAuth';

interface HabitFormProps {
  existingHabit?: Habit;
  initialData?: Partial<HabitCreate>;
  onHabitCreated?: (newHabit: Habit) => void;
  onHabitUpdated?: (updatedHabit: Habit) => void;
}

const HabitForm: React.FC<HabitFormProps> = ({ existingHabit, initialData, onHabitCreated, onHabitUpdated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [category, setCategory] = useState('Saúde');
  const [stem, setStem] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    const data = existingHabit || initialData;
    if (data) {
        setTitle(data.title || '');
        setDescription(data.description || '');
        setFrequency(data.frequency || 'daily');
        setCategory(data.category || 'Saúde');
        setStem(data.stem || '');
        if ('is_active' in data) {
            setIsActive(data.is_active ?? true);
        }
    }
  }, [existingHabit, initialData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Erro de autenticação.");
      return;
    }
    setIsLoading(true);
    setError('');

    try {
      if (existingHabit) {
        const habitUpdate: HabitUpdate = { title, description, category, frequency, stem, is_active: isActive };
        const updatedHabit = await api.updateHabit(token, existingHabit.id, habitUpdate);
        if (onHabitUpdated) onHabitUpdated(updatedHabit);
      } else {
        const habitCreate: HabitCreate = { title, description, category, frequency, stem };
        const newHabit = await api.createHabit(token, habitCreate);
        if (onHabitCreated) onHabitCreated(newHabit);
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
        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
      </div>
      <div>
        <label htmlFor="stem" className="block text-sm font-medium text-slate-300 mb-1">Gatilho do Hábito <span className="text-slate-400">(Opcional)</span></label>
        <input id="stem" type="text" value={stem} onChange={e => setStem(e.target.value)} placeholder="ex: Depois do meu café da manhã..." className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-1">Categoria</label>
          <input id="category" type="text" value={category} onChange={e => setCategory(e.target.value)} required className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
        </div>
        <div className="flex-1">
          <label htmlFor="frequency" className="block text-sm font-medium text-slate-300 mb-1">Frequência</label>
          <select id="frequency" value={frequency} onChange={e => setFrequency(e.target.value as any)} required className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
            <option value="daily">Diário</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensal</option>
          </select>
        </div>
      </div>
      {existingHabit && (
        <div className="flex items-center">
            <input id="is_active" type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"/>
            <label htmlFor="is_active" className="ml-2 block text-sm text-slate-300">Ativo</label>
        </div>
       )}

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="flex justify-end pt-4">
        <button type="submit" disabled={isLoading} className="bg-cyan-600 text-white font-bold py-2 px-4 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 transition-colors disabled:bg-slate-600">
          {isLoading ? 'Salvando...' : (existingHabit ? 'Atualizar Hábito' : 'Criar Hábito')}
        </button>
      </div>
    </form>
  );
};

export default HabitForm;