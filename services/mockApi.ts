import { User, Goal, Habit, GoalCreate, GoalUpdate, HabitCreate, HabitUpdate, HabitLogCreate, GoalProgressCreate } from '../types';

const MOCK_DELAY = 500;

const initStorage = <T,>(key: string, defaultValue: T): T => {
    try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key “${key}”:`, error);
        return defaultValue;
    }
};

let users: User[] = initStorage('users', []);
let goals: Goal[] = initStorage('goals', []);
let habits: Habit[] = initStorage('habits', []);
let nextUserId = Math.max(0, ...users.map(u => u.id)) + 1;
let nextGoalId = Math.max(0, ...goals.map(g => g.id)) + 1;
let nextHabitId = Math.max(0, ...habits.map(h => h.id)) + 1;

const persist = () => {
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('goals', JSON.stringify(goals));
    localStorage.setItem('habits', JSON.stringify(habits));
};

const findUserByToken = (token: string): User | undefined => {
    const username = atob(token).split(':')[0];
    return users.find(u => u.username === username);
};

export const register = (username: string, email: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (users.some(u => u.username === username)) {
                reject(new Error("Nome de usuário já registrado"));
                return;
            }
            if (users.some(u => u.email === email)) {
                reject(new Error("E-mail já registrado"));
                return;
            }
            const newUser: User = {
                id: nextUserId++,
                username,
                email,
                is_active: true,
                is_admin: false,
                created_at: new Date().toISOString().split('T')[0],
            };
            users.push(newUser);
            persist();
            resolve(newUser);
        }, MOCK_DELAY);
    });
};

export const login = (username: string, password: string): Promise<{ access_token: string }> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = users.find(u => u.username === username);
            if (user && user.is_active) {
                // Mock password check is always true
                const token = btoa(`${username}:${password}`);
                resolve({ access_token: token });
            } else {
                reject(new Error("Credenciais inválidas ou usuário inativo"));
            }
        }, MOCK_DELAY);
    });
};

export const getCurrentUser = (token: string): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            if (user) {
                resolve(user);
            } else {
                reject(new Error("Token inválido"));
            }
        }, MOCK_DELAY / 2);
    });
};

// Goals
export const fetchGoals = (token: string): Promise<Goal[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            resolve(user ? goals.filter(g => g.owner_id === user.id) : []);
        }, MOCK_DELAY);
    });
};

export const createGoal = (token: string, goalData: GoalCreate): Promise<Goal> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            if (!user) return reject(new Error("Não autorizado"));
            const userGoals = goals.filter(g => g.owner_id === user.id);
            if (userGoals.length >= 10) { // Increased limit
                return reject(new Error("O usuário pode ter no máximo 10 metas."));
            }
            const newGoal: Goal = {
                ...goalData,
                id: nextGoalId++,
                owner_id: user.id,
                start_date: new Date().toISOString().split('T')[0],
                is_completed: false,
                progress_records: [],
                reminder: goalData.reminder || 'none',
            };
            goals.push(newGoal);
            persist();
            resolve(newGoal);
        }, MOCK_DELAY);
    });
};

export const updateGoal = (token: string, goalId: number, goalData: GoalUpdate): Promise<Goal> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            const goalIndex = goals.findIndex(g => g.id === goalId && g.owner_id === user?.id);
            if (goalIndex === -1) return reject(new Error("Meta não encontrada"));
            goals[goalIndex] = { ...goals[goalIndex], ...goalData };
            persist();
            resolve(goals[goalIndex]);
        }, MOCK_DELAY);
    });
};

export const deleteGoal = (token: string, goalId: number): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            const initialLength = goals.length;
            goals = goals.filter(g => !(g.id === goalId && g.owner_id === user?.id));
            if (goals.length === initialLength) return reject(new Error("Meta não encontrada"));
            persist();
            resolve();
        }, MOCK_DELAY);
    });
};

export const addGoalProgress = (token: string, goalId: number, progressData: GoalProgressCreate): Promise<Goal> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            const goalIndex = goals.findIndex(g => g.id === goalId && g.owner_id === user?.id);
            if (goalIndex === -1) return reject(new Error("Meta não encontrada"));
            
            const currentProgress = goals[goalIndex].progress_records.reduce((sum, r) => sum + r.value, 0);
            if (currentProgress + progressData.value > 100) {
                 return reject(new Error("O progresso não pode exceder 100%."));
            }

            const newProgress = {
                ...progressData,
                id: Math.random(),
                goal_id: goalId,
                date: new Date().toISOString().split('T')[0]
            };
            goals[goalIndex].progress_records.push(newProgress);
            persist();
            resolve(goals[goalIndex]);
        }, MOCK_DELAY);
    });
};


// Habits
export const fetchHabits = (token: string): Promise<Habit[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            resolve(user ? habits.filter(h => h.owner_id === user.id) : []);
        }, MOCK_DELAY);
    });
};

export const createHabit = (token: string, habitData: HabitCreate): Promise<Habit> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            if (!user) return reject(new Error("Não autorizado"));
            const newHabit: Habit = {
                ...habitData,
                id: nextHabitId++,
                owner_id: user.id,
                is_active: true,
                logs: [],
                stem: habitData.stem || '',
            };
            habits.push(newHabit);
            persist();
            resolve(newHabit);
        }, MOCK_DELAY);
    });
};

export const updateHabit = (token: string, habitId: number, habitData: HabitUpdate): Promise<Habit> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            const habitIndex = habits.findIndex(h => h.id === habitId && h.owner_id === user?.id);
            if (habitIndex === -1) return reject(new Error("Hábito não encontrado"));
            habits[habitIndex] = { ...habits[habitIndex], ...habitData };
            persist();
            resolve(habits[habitIndex]);
        }, MOCK_DELAY);
    });
};

export const deleteHabit = (token: string, habitId: number): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            const initialLength = habits.length;
            habits = habits.filter(h => !(h.id === habitId && h.owner_id === user?.id));
            if (habits.length === initialLength) return reject(new Error("Hábito não encontrado"));
            persist();
            resolve();
        }, MOCK_DELAY);
    });
};

export const logHabit = (token: string, habitId: number, logData: HabitLogCreate): Promise<Habit> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = findUserByToken(token);
            const habitIndex = habits.findIndex(h => h.id === habitId && h.owner_id === user?.id);
            if (habitIndex === -1) return reject(new Error("Hábito não encontrado"));
            
            const today = new Date().toISOString().split('T')[0];
            const existingLogIndex = habits[habitIndex].logs.findIndex(l => l.date === today);

            if (existingLogIndex !== -1) {
                // Toggle completion
                habits[habitIndex].logs.splice(existingLogIndex, 1);
            } else {
                const newLog = {
                    id: Math.random(),
                    habit_id: habitId,
                    date: today,
                    is_completed: true,
                    notes: logData.notes
                };
                habits[habitIndex].logs.push(newLog);
            }
            
            persist();
            resolve(habits[habitIndex]);
        }, MOCK_DELAY);
    });
};