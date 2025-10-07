import React, { useState } from 'react';
import { getAIRecommendations } from '../services/geminiService';
import { AISuggestion, AISuggestedHabit } from '../types';
import Loader from './Loader';
import { SparklesIcon, PlusIcon, TargetIcon, MilestoneIcon, RepeatIcon } from './icons';

interface AIAssistantProps {
    onAddGoal: (title: string, description?: string) => void;
    onAddHabit: (habit: AISuggestedHabit) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onAddGoal, onAddHabit }) => {
  const [topic, setTopic] = useState('');
  const [suggestion, setSuggestion] = useState<AISuggestion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Por favor, insira um tópico.');
      return;
    }
    setIsLoading(true);
    setError('');
    setSuggestion(null);
    try {
      const result = await getAIRecommendations(topic);
      setSuggestion(result);
    } catch (err: any) {
      setError(err.message || 'Falha ao obter sugestões.');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700 sticky top-24">
      <div className="flex items-center gap-3 mb-4">
        <SparklesIcon className="h-7 w-7 text-cyan-400" />
        <h2 className="text-2xl font-bold text-white">Assistente IA</h2>
      </div>
      <p className="text-slate-400 mb-4">Precisa de inspiração? Descreva um objetivo, e eu criarei um plano completo para você.</p>
      
      <div className="space-y-4">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="ex: 'aprender violão', 'correr 5km'"
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-cyan-600 text-white font-bold py-2 px-4 rounded-md hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 transition-all duration-200 disabled:bg-slate-600"
        >
          {isLoading ? 'Gerando Plano...' : 'Gerar Plano'}
        </button>
      </div>

      {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}

      <div className="mt-6">
        {isLoading && <Loader />}
        {suggestion && (
          <div className="space-y-6 animate-fadeIn">
            {/* Main Goal */}
            <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
              <div className="flex items-center gap-2 text-cyan-400 mb-2">
                <TargetIcon className="w-5 h-5"/>
                <h4 className="font-bold uppercase text-sm tracking-wider">Meta Principal</h4>
              </div>
              <h3 className="font-bold text-lg text-white">{suggestion.goalTitle}</h3>
              <p className="text-sm text-slate-300 mb-3">{suggestion.goalDescription}</p>
              <button
                  onClick={() => onAddGoal(suggestion.goalTitle, suggestion.goalDescription)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs bg-cyan-600/50 text-cyan-100 font-semibold py-1.5 px-3 rounded-md hover:bg-cyan-600/80 transition-colors"
              >
                  <PlusIcon className="w-3 h-3" />
                  Adicionar Meta
              </button>
            </div>
            {/* Milestones */}
            <div>
              <div className="flex items-center gap-2 text-cyan-400 mb-2">
                <MilestoneIcon className="w-5 h-5"/>
                <h4 className="font-bold uppercase text-sm tracking-wider">Marcos</h4>
              </div>
              <div className="space-y-2">
                {suggestion.milestones.map((m, index) => (
                  <div key={index} className="bg-slate-700/50 p-3 rounded-lg border border-slate-600">
                    <h5 className="font-semibold text-white text-sm">{m.title}</h5>
                    <p className="text-xs text-slate-400 mb-2">{m.description}</p>
                     <button
                        onClick={() => onAddGoal(m.title, m.description)}
                        className="w-full flex items-center justify-center gap-1.5 text-xs bg-slate-600/50 text-slate-100 font-semibold py-1.5 px-3 rounded-md hover:bg-slate-600/80 transition-colors"
                    >
                         <PlusIcon className="w-3 h-3" />
                        Adicionar como Meta
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {/* Habits */}
            <div>
              <div className="flex items-center gap-2 text-cyan-400 mb-2">
                <RepeatIcon className="w-5 h-5"/>
                <h4 className="font-bold uppercase text-sm tracking-wider">Hábitos de Apoio</h4>
              </div>
              <div className="space-y-2">
                {suggestion.habits.map((h, index) => (
                  <div key={index} className="bg-slate-700/50 p-3 rounded-lg border border-slate-600 flex justify-between items-center">
                    <div>
                      <h5 className="font-semibold text-white text-sm">{h.title}</h5>
                      <p className="text-xs text-slate-400 capitalize">{h.frequency === 'daily' ? 'Diário' : 'Semanal'}</p>
                    </div>
                     <button
                        onClick={() => onAddHabit(h)}
                        className="flex items-center justify-center gap-1.5 text-xs bg-slate-600/50 text-slate-100 font-semibold py-1.5 px-3 rounded-md hover:bg-slate-600/80 transition-colors"
                    >
                        <PlusIcon className="w-3 h-3" />
                        Adicionar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistant;