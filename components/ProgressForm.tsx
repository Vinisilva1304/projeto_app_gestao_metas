import React, { useState, FormEvent } from 'react';
import { Goal, GoalProgressCreate } from '../types';
import * as api from '../services/mockApi';
import { useAuth } from '../hooks/useAuth';

interface ProgressFormProps {
  goalId: number;
  onProgressAdded: (updatedGoal: Goal) => void;
  closeModal: () => void;
}

const ProgressForm: React.FC<ProgressFormProps> = ({ goalId, onProgressAdded, closeModal }) => {
  const [value, setValue] = useState(10);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Erro de autenticação.");
      return;
    }
    if (value <= 0) {
        setError("O valor do progresso deve ser positivo.");
        return;
    }
    setIsLoading(true);
    setError('');

    const progressData: GoalProgressCreate = { value: Number(value), notes };
    
    try {
      const updatedGoal = await api.addGoalProgress(token, goalId, progressData);
      onProgressAdded(updatedGoal);
      closeModal();
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="value" className="block text-sm font-medium text-slate-300 mb-1">Progresso Adicionado (%)</label>
        <input 
          id="value" 
          type="number" 
          value={value} 
          onChange={e => setValue(Number(e.target.value))} 
          required 
          min="1"
          max="100"
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" 
        />
      </div>
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-slate-300 mb-1">Anotações <span className="text-slate-400">(Opcional)</span></label>
        <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
      </div>
      
      {error && <p className="text-red-400 text-sm text-center">{error}</p>}

      <div className="flex justify-end pt-4">
        <button type="submit" disabled={isLoading} className="bg-cyan-600 text-white font-bold py-2 px-4 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 transition-colors disabled:bg-slate-600">
          {isLoading ? 'Salvando...' : 'Adicionar Progresso'}
        </button>
      </div>
    </form>
  );
};

export default ProgressForm;