import React, { useState } from 'react';
import Header from './Header';
import GoalList from './GoalList';
import HabitList from './HabitList';
import AIAssistant from './AIAssistant';
import { AISuggestion, GoalCreate, HabitCreate, AISuggestedMilestone, AISuggestedHabit } from '../types';

const Dashboard: React.FC = () => {
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [initialGoalData, setInitialGoalData] = useState<Partial<GoalCreate> | undefined>(undefined);
  
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [initialHabitData, setInitialHabitData] = useState<Partial<HabitCreate> | undefined>(undefined);

  const handleOpenGoalModal = (data?: Partial<GoalCreate>) => {
      setInitialGoalData(data);
      setIsGoalModalOpen(true);
  };

  const handleCloseGoalModal = () => {
      setIsGoalModalOpen(false);
      setInitialGoalData(undefined);
  };
  
  const handleOpenHabitModal = (data?: Partial<HabitCreate>) => {
      setInitialHabitData(data);
      setIsHabitModalOpen(true);
  };
  
  const handleCloseHabitModal = () => {
      setIsHabitModalOpen(false);
      setInitialHabitData(undefined);
  };

  const handleAddGoalFromAI = (title: string, description?: string) => {
      handleOpenGoalModal({ title, description });
  };

  const handleAddHabitFromAI = (habit: AISuggestedHabit) => {
      handleOpenHabitModal({
          title: habit.title,
          frequency: habit.frequency,
      });
  };

  return (
    <>
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <GoalList 
              isModalOpen={isGoalModalOpen}
              onOpenModal={handleOpenGoalModal}
              onCloseModal={handleCloseGoalModal}
              initialData={initialGoalData}
            />
            <HabitList 
              isModalOpen={isHabitModalOpen}
              onOpenModal={handleOpenHabitModal}
              onCloseModal={handleCloseHabitModal}
              initialData={initialHabitData}
            />
          </div>
          <div className="lg:col-span-1">
            <AIAssistant onAddGoal={handleAddGoalFromAI} onAddHabit={handleAddHabitFromAI} />
          </div>
        </div>
      </main>
    </>
  );
};

export default Dashboard;