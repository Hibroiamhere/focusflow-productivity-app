import { useState, useEffect } from 'react';
import { api } from '../api';
import { Task, Goal, Habit, Category, Note, Template, AppSettings, DailyReview } from '../types';
import { v4 as uuidv4 } from '../utils/uuid';

const defaultCategories: Category[] = [
  { id: '1', name: 'Work', color: '#3B82F6', icon: 'briefcase' },
  { id: '2', name: 'Study', color: '#8B5CF6', icon: 'book' },
  { id: '3', name: 'Health', color: '#10B981', icon: 'heart' },
  { id: '4', name: 'Personal', color: '#F59E0B', icon: 'user' },
  { id: '5', name: 'Finance', color: '#EF4444', icon: 'dollar' },
  { id: '6', name: 'Other', color: '#6B7280', icon: 'folder' },
];

const defaultSettings: AppSettings = {
  darkMode: false,
  appLock: true, // Enable lock by default for security
  firstRunComplete: false, // Track first run
  theme: 'default',
  fontSize: 'medium',
  notifications: true,
  soundEnabled: true,
};

const defaultTemplates: Template[] = [
  {
    id: '1',
    name: 'Morning Routine',
    description: 'Start your day right',
    type: 'habits',
    category: 'Health',
    items: [
      { title: 'Wake up early', frequency: 1 },
      { title: 'Drink water', frequency: 1 },
      { title: 'Exercise', frequency: 1 },
      { title: 'Meditate', frequency: 1 },
    ],
  },
  {
    id: '2',
    name: 'Study Plan',
    description: 'Effective study routine',
    type: 'tasks',
    category: 'Study',
    items: [
      { title: 'Review notes', priority: 'high' as const },
      { title: 'Complete assignments', priority: 'high' as const },
      { title: 'Practice problems', priority: 'medium' as const },
    ],
  },
  {
    id: '3',
    name: 'Workout Plan',
    description: 'Weekly fitness routine',
    type: 'habits',
    category: 'Health',
    items: [
      { title: 'Cardio', frequency: 3 },
      { title: 'Strength training', frequency: 2 },
      { title: 'Stretching', frequency: 1 },
    ],
  },
];

export function useAppData() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [notes, setNotes] = useState<Note[]>([]);
  const [templates, setTemplates] = useState<Template[]>(defaultTemplates);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [reviews, setReviews] = useState<DailyReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial Fetch
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.syncAll();
        if (data.tasks) setTasks(data.tasks);
        if (data.goals) setGoals(data.goals);
        if (data.habits) setHabits(data.habits);
        if (data.notes) setNotes(data.notes);
        if (data.reviews) setReviews(data.reviews);
        
        if (data.categories && data.categories.length > 0) setCategories(data.categories);
        if (data.templates && data.templates.length > 0) setTemplates(data.templates);
        if (data.settings) setSettings(data.settings);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...task,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, newTask]);
    api.create('tasks', newTask).catch(err => console.error(err));
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => {
        const taskIndex = prev.findIndex(t => t.id === id);
        if (taskIndex === -1) return prev;
        
        const task = prev[taskIndex];
        const updatedTask = { ...task, ...updates, updatedAt: new Date().toISOString() };
        api.update('tasks', id, updatedTask).catch(err => console.error(err));
        
        const newTasks = [...prev];
        newTasks[taskIndex] = updatedTask;
        return newTasks;
    });
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    api.delete('tasks', id).catch(err => console.error(err));
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => {
        const taskIndex = prev.findIndex(t => t.id === id);
        if (taskIndex === -1) return prev;
        
        const task = prev[taskIndex];
        const updatedTask = { ...task, completed: !task.completed, updatedAt: new Date().toISOString() };
        api.update('tasks', id, updatedTask).catch(err => console.error(err));
        
        const newTasks = [...prev];
        newTasks[taskIndex] = updatedTask;
        return newTasks;
    });
  };

  const addGoal = (goal: Omit<Goal, 'id' | 'createdAt' | 'progress'>) => {
    const newGoal: Goal = {
      ...goal,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      progress: 0,
    };
    setGoals((prev) => [...prev, newGoal]);
    api.create('goals', newGoal).catch(err => console.error(err));
    return newGoal;
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    setGoals(prev => {
        const index = prev.findIndex(g => g.id === id);
        if (index === -1) return prev;
        const updatedGoal = { ...prev[index], ...updates };
        api.update('goals', id, updatedGoal).catch(err => console.error(err));
        const newGoals = [...prev];
        newGoals[index] = updatedGoal;
        return newGoals;
    });
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((goal) => goal.id !== id));
    api.delete('goals', id).catch(err => console.error(err));
  };

  const updateGoalProgress = (id: string, progress: number) => {
    setGoals(prev => {
        const index = prev.findIndex(g => g.id === id);
        if (index === -1) return prev;
        const updatedGoal = { ...prev[index], progress: Math.min(100, Math.max(0, progress)) };
        api.update('goals', id, updatedGoal).catch(err => console.error(err));
        const newGoals = [...prev];
        newGoals[index] = updatedGoal;
        return newGoals;
    });
  };

  const addHabit = (habit: Omit<Habit, 'id' | 'streak' | 'completedDates' | 'startDate'>) => {
    const newHabit: Habit = {
      ...habit,
      id: uuidv4(),
      streak: 0,
      completedDates: [],
      startDate: new Date().toISOString().split('T')[0],
    };
    setHabits((prev) => [...prev, newHabit]);
    api.create('habits', newHabit).catch(err => console.error(err));
    return newHabit;
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setHabits(prev => {
        const index = prev.findIndex(h => h.id === id);
        if (index === -1) return prev;
        const updatedHabit = { ...prev[index], ...updates };
        api.update('habits', id, updatedHabit).catch(err => console.error(err));
        const newHabits = [...prev];
        newHabits[index] = updatedHabit;
        return newHabits;
    });
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
    api.delete('habits', id).catch(err => console.error(err));
  };

  const toggleHabitCompletion = (id: string, date: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) return habit;
        const isCompleted = habit.completedDates.includes(date);
        const newDates = isCompleted
          ? habit.completedDates.filter((d) => d !== date)
          : [...habit.completedDates, date];
        
        let streak = 0;
        const sortedDates = [...newDates].sort();
        const today = new Date().toISOString().split('T')[0];
        
        for (let i = sortedDates.length - 1; i >= 0; i--) {
          const checkDate = new Date(sortedDates[i]);
          const expectedDate = new Date(today);
          expectedDate.setDate(expectedDate.getDate() - (sortedDates.length - 1 - i));
          
          if (checkDate.toISOString().split('T')[0] === expectedDate.toISOString().split('T')[0]) {
            streak++;
          } else {
            break;
          }
        }
        
        const updatedHabit = { ...habit, completedDates: newDates, streak };
        api.update('habits', id, updatedHabit).catch(err => console.error(err));
        return updatedHabit;
      })
    );
  };

  const addNote = (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: Note = {
      ...note,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [...prev, newNote]);
    api.create('notes', newNote).catch(err => console.error(err));
    return newNote;
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev => {
        const index = prev.findIndex(n => n.id === id);
        if (index === -1) return prev;
        const updatedNote = { ...prev[index], ...updates, updatedAt: new Date().toISOString() };
        api.update('notes', id, updatedNote).catch(err => console.error(err));
        const newNotes = [...prev];
        newNotes[index] = updatedNote;
        return newNotes;
    });
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
    api.delete('notes', id).catch(err => console.error(err));
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings((prev) => {
        const newSettings = { ...prev, ...updates };
        api.updateSettings(newSettings).catch(err => console.error(err));
        return newSettings;
    });
  };

  const addReview = (review: DailyReview) => {
    setReviews((prev) => {
      const filtered = prev.filter((r) => r.date !== review.date);
      const reviewWithId = { ...review, id: review.date, type: 'reviews' }; 
      api.create('reviews', reviewWithId).catch(err => console.error(err));
      return [...filtered, review];
    });
  };

  const getReview = (date: string) => {
    return reviews.find((r) => r.date === date);
  };

  return {
    tasks,
    goals,
    habits,
    categories,
    notes,
    templates,
    settings,
    reviews,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addGoal,
    updateGoal,
    deleteGoal,
    updateGoalProgress,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitCompletion,
    addNote,
    updateNote,
    deleteNote,
    updateSettings,
    addReview,
    getReview,
  };
}
