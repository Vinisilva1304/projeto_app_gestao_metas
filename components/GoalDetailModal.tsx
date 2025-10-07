import React from 'react';
import { Goal } from '../types';
import Modal from './Modal';
import ProgressChart from './ProgressChart';
import { TargetIcon } from './icons';

interface GoalDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: Goal;
}

const GoalDetailModal: React.FC<GoalDetailModalProps> = ({ isOpen, onClose, goal }) => {
  if (!isOpen) return null;

  const totalProgress = goal.progress_records.reduce((sum, record) => sum + record.value, 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detalhes da Meta">
      <div className="space-y-6">
        <div>
            <h3 className="font-bold text-xl text-white mb-1">{goal.title}</h3>
            <p className="text-sm text-slate-400">{goal.description}</p>
        </div>

        <div>
            <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-300">Progresso Total</span>
                <span className="font-semibold text-white">{totalProgress}%</span>
            </div>
            <div className="w-full bg-slate-600 rounded-full h-2.5">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2.5 rounded-full" style={{ width: `${totalProgress}%` }}></div>
            </div>
        </div>
        
        <div>
          <h4 className="text-lg font-semibold text-white mb-2">Progresso ao Longo do Tempo</h4>
          {goal.progress_records.length > 0 ? (
            <div className="bg-slate-700/50 p-4 rounded-lg">
                <ProgressChart progressRecords={goal.progress_records} />
            </div>
          ) : (
            <p className="text-slate-400 text-sm text-center py-4">Nenhum progresso foi registrado ainda.</p>
          )}
        </div>

        <div>
          <h4 className="text-lg font-semibold text-white mb-2">Registro de Progresso</h4>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {goal.progress_records.length > 0 ? (
                [...goal.progress_records].reverse().map(record => (
                    <div key={record.id} className="bg-slate-700/50 p-3 rounded-lg">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold text-cyan-400">+{record.value}% de Progresso</span>
                            <span className="text-xs text-slate-400">{new Date(record.date).toLocaleDateString()}</span>
                        </div>
                        {record.notes && <p className="text-sm text-slate-300 mt-1">{record.notes}</p>}
                    </div>
                ))
            ) : (
                <p className="text-slate-400 text-sm text-center py-4">Nenhuma entrada de progresso encontrada.</p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default GoalDetailModal;