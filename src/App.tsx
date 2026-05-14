import { useState, useMemo, useEffect } from 'react';
import { useAppData } from './hooks/useAppData';
import { Task, Goal, Habit, Note, MoodType } from './types';
import { notificationService } from './services/notificationService';
import { api } from './api';
import { 
  CheckCircle2, Circle, Plus, Calendar, Target, Repeat,
  Settings, Home, Search, Bell,
  Moon, Sun, ChevronLeft, ChevronRight, X, Edit2, Trash2,
  Clock, Folder, Zap, BookOpen, Heart, Smile, Frown, Meh,
  Flame, Lock, Unlock,
  ListTodo, LayoutDashboard, Notebook, Shield
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, parseISO, addMonths, subMonths, startOfWeek, addDays } from 'date-fns';

type Tab = 'home' | 'tasks' | 'goals' | 'habits' | 'calendar' | 'timer' | 'notes' | 'settings';

const motivationalQuotes = [
  "The secret of getting ahead is getting started.",
  "Success is not final, failure is not fatal: It is the courage to continue that counts.",
  "Believe you can and you're halfway there.",
  "The only way to do great work is to love what you do.",
  "Don't watch the clock; do what it does. Keep going.",
  "You are never too old to set another goal or to dream a new dream.",
  "The future belongs to those who believe in the beauty of their dreams.",
  "It does not matter how slowly you go as long as you do not stop.",
];

const moodIcons: Record<MoodType, typeof Smile> = {
  happy: Smile,
  excited: Zap,
  calm: Heart,
  neutral: Meh,
  sad: Frown,
  stressed: Frown,
};

const priorityColors = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function App() {
  const appData = useAppData();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [showModal, setShowModal] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterCategory] = useState<string>('all');
  const [showAppLock, setShowAppLock] = useState(true); // Always locked initially
  const [isFirstRun, setIsFirstRun] = useState(false); // Track first run
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerType, setTimerType] = useState<'focus' | 'break'>('focus');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showDailyBriefing, setShowDailyBriefing] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  // Apply dark mode
  useEffect(() => {
    if (appData.settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [appData.settings.darkMode]);

  // Check app lock on mount - ALWAYS require authentication
  useEffect(() => {
    if (!appData.loading) {
      // Check if this is first run (no secure PIN set up yet)
      const hasSecurePin = !!appData.settings.hashedPin;
      const hasOldPin = !!appData.settings.pin;
      
      if (!hasSecurePin && !hasOldPin) {
        setIsFirstRun(true);
        setShowAppLock(true);
      } else {
        // Normal lock screen (migration will handle hashing the old pin on server)
        setIsFirstRun(false);
        setShowAppLock(true);
      }
    }
  }, [appData.loading, appData.settings.hashedPin, appData.settings.pin]);

  // Unlock logic with server-side verification
  useEffect(() => {
    if (showAppLock && pinInput.length === 4 && !isFirstRun) {
      // Verify PIN with server
      const verifyPin = async () => {
        try {
          const result = await api.verifyPin(pinInput);
          if (result.valid) {
            setShowAppLock(false);
            setPinInput('');
            setPinError('');
          } else {
            // Wrong PIN
            setPinError('Incorrect PIN');
            setTimeout(() => {
              setPinInput('');
              setPinError('');
            }, 1000);
          }
        } catch (error) {
          console.error('PIN verification error:', error);
          setPinError('Verification failed');
          setTimeout(() => {
            setPinInput('');
            setPinError('');
          }, 1000);
        }
      };
      verifyPin();
    } else if (isFirstRun && pinInput.length === 4) {
      // First run - set up PIN
      const setupPin = async () => {
        try {
          const result = await api.setPin(pinInput);
          if (result.success) {
            appData.updateSettings({ firstRunComplete: true, appLock: true });
            setIsFirstRun(false);
            setShowAppLock(false);
            setPinInput('');
            setPinError('');
          } else {
            setPinError('Failed to set PIN');
            setTimeout(() => {
              setPinInput('');
              setPinError('');
            }, 1000);
          }
        } catch (error) {
          console.error('PIN setup error:', error);
          setPinError('Setup failed');
          setTimeout(() => {
            setPinInput('');
            setPinError('');
          }, 1000);
        }
      };
      setupPin();
    }
  }, [pinInput, showAppLock, isFirstRun]);

  const todaysGoals = useMemo(() => {
     const today = new Date().toISOString().split('T')[0];
     return appData.goals.filter(g => g.targetDate === today && g.progress < 100);
  }, [appData.goals, appData.loading]);

  useEffect(() => {
    if (!showAppLock && todaysGoals.length > 0 && !appData.loading) {
       setShowDailyBriefing(true);
    }
  }, [showAppLock, appData.loading]);

  // Keyboard PIN support
  useEffect(() => {
    if (!showAppLock) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setPinInput(prev => prev.length < 4 ? prev + e.key : prev);
      } else if (e.key === 'Backspace') {
        setPinInput(prev => prev.slice(0, -1));
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAppLock]);

  // Auto-lock idle timer (1 min)
  useEffect(() => {
    if (!appData.settings.appLock) return;

    let timeoutId: any;
    
    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (!showAppLock) {
        timeoutId = setTimeout(() => setShowAppLock(true), 60000);
      }
    };
    
    if (!showAppLock) {
        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keydown', resetTimer);
        window.addEventListener('click', resetTimer);
        window.addEventListener('touchstart', resetTimer);
        resetTimer();
    }
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [showAppLock, appData.settings.appLock]);

  // Notifications Logic
  useEffect(() => {
    if (appData.settings.notifications && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, [appData.settings.notifications]);

  // Fetch statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch stats', err);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [appData.tasks, appData.habits, appData.goals]);

  // Notification reminder system - Check every minute
  useEffect(() => {
    if (!appData.settings.notifications) return;

    const checkReminders = () => {
      notificationService.checkTaskReminders(appData.tasks);
      notificationService.checkHabitReminders(appData.habits);
      notificationService.checkGoalReminders(appData.goals);
    };

    // Check immediately
    checkReminders();

    // Then check every minute
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [appData.tasks, appData.habits, appData.goals, appData.settings.notifications]);

  // PWA Install helper
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    }
  };

  // Timer tick logic
  useEffect(() => {
    let interval: any;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerActive(false);
      const message = timerType === 'focus' ? 'Focus session complete! Time for a break.' : 'Break over! Ready to focus?';
      notificationService.sendNotification(message, { 
        body: 'Great job staying productive!',
        requireInteraction: true 
      });
      if (timerType === 'focus') {
           setTimerType('break');
           setTimerSeconds(5 * 60);
      } else {
           setTimerType('focus');
           setTimerSeconds(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, timerType]);

  // Sync update indicator
  useEffect(() => {
    if (!appData.loading) {
       setLastSaved(new Date());
       const timeout = setTimeout(() => setLastSaved(null), 2000);
       return () => clearTimeout(timeout);
    }
  }, [appData.tasks, appData.goals, appData.habits, appData.notes, appData.reviews]);




  const filteredTasks = useMemo(() => {
    return appData.tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
      const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
      return matchesSearch && matchesPriority && matchesCategory;
    });
  }, [appData.tasks, searchQuery, filterPriority, filterCategory]);

  const todayTasks = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return appData.tasks.filter((task) => task.dueDate === today && !task.completed);
  }, [appData.tasks]);

  const completedTodayTasks = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return appData.tasks.filter((task) => task.dueDate === today && task.completed);
  }, [appData.tasks]);

  const activeHabits = useMemo(() => {
    return appData.habits.filter((h) => !h.endDate || new Date(h.endDate) >= new Date());
  }, [appData.habits]);

  const upcomingDeadlines = useMemo(() => {
    const today = new Date();
    const nextWeek = addDays(today, 7);
    return appData.tasks
      .filter((task) => {
        if (!task.dueDate || task.completed) return false;
        const dueDate = parseISO(task.dueDate);
        return dueDate >= today && dueDate <= nextWeek;
      })
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
  }, [appData.tasks]);

  const getDailyQuote = () => {
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return motivationalQuotes[dayOfYear % motivationalQuotes.length];
  };

  const getHabitCompletionStatus = (habit: Habit, date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return habit.completedDates.includes(dateStr);
  };

  // Form states
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: '',
    description: '',
    priority: 'medium',
    category: 'Work',
    tags: [],
    subtasks: [],
  });

  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    title: '',
    description: '',
    category: 'Work',
    milestones: [],
    linkedTaskIds: [],
  });

  const [newHabit, setNewHabit] = useState<Partial<Habit>>({
    title: '',
    description: '',
    type: 'daily',
    frequency: 1,
    color: '#3B82F6',
  });

  const [newNote, setNewNote] = useState<Partial<Note>>({
    title: '',
    content: '',
    mood: 'neutral',
  });

  const [tagInput, setTagInput] = useState('');

  const handleAddTask = () => {
    if (!newTask.title?.trim()) return;
    appData.addTask({
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority as 'low' | 'medium' | 'high',
      category: newTask.category || 'Other',
      tags: newTask.tags || [],
      subtasks: newTask.subtasks || [],
      dueDate: newTask.dueDate,
      dueTime: newTask.dueTime,
      completed: false,
      isPrivate: newTask.isPrivate,
    });
    setNewTask({ title: '', description: '', priority: 'medium', category: 'Work', tags: [], subtasks: [] });
    setShowModal(null);
  };

  const handleAddGoal = () => {
    if (!newGoal.title?.trim()) return;
    appData.addGoal({
      title: newGoal.title,
      description: newGoal.description,
      category: newGoal.category || 'Work',
      milestones: newGoal.milestones || [],
      linkedTaskIds: [],
      targetDate: newGoal.targetDate,
      isPrivate: newGoal.isPrivate,
    });
    setNewGoal({ title: '', description: '', category: 'Work', milestones: [], linkedTaskIds: [] });
    setShowModal(null);
  };

  const handleAddHabit = () => {
    if (!newHabit.title?.trim()) return;
    appData.addHabit({
      title: newHabit.title,
      description: newHabit.description,
      type: newHabit.type as 'daily' | 'temporary',
      frequency: newHabit.frequency || 1,
      color: newHabit.color || '#3B82F6',
      reminderTime: newHabit.reminderTime,
      endDate: newHabit.type === 'temporary' ? newHabit.endDate : undefined,
      isPrivate: newHabit.isPrivate,
    });
    setNewHabit({ title: '', description: '', type: 'daily', frequency: 1, color: '#3B82F6' });
    setShowModal(null);
  };

  const handleAddNote = () => {
    if (!newNote.title?.trim()) return;
    appData.addNote({
      title: newNote.title,
      content: newNote.content || '',
      mood: newNote.mood || 'neutral',
      isPrivate: newNote.isPrivate,
    });
    setNewNote({ title: '', content: '', mood: 'neutral' });
    setShowModal(null);
  };

  // Export/Import handlers
  const handleExportData = () => {
    const exportData = {
      tasks: appData.tasks,
      goals: appData.goals,
      habits: appData.habits,
      notes: appData.notes,
      reviews: appData.reviews,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `focusflow-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importData = JSON.parse(e.target?.result as string);
        
        // Import tasks
        if (importData.tasks) {
          importData.tasks.forEach((task: Task) => {
            appData.addTask(task);
          });
        }
        
        // Import goals
        if (importData.goals) {
          importData.goals.forEach((goal: Goal) => {
            appData.addGoal(goal);
          });
        }
        
        // Import habits
        if (importData.habits) {
          importData.habits.forEach((habit: Habit) => {
            appData.addHabit(habit);
          });
        }
        
        // Import notes
        if (importData.notes) {
          importData.notes.forEach((note: Note) => {
            appData.addNote(note);
          });
        }
        
        alert('Data imported successfully!');
      } catch (err) {
        alert('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const addTag = () => {
    if (tagInput.trim() && newTask.tags) {
      setNewTask({ ...newTask, tags: [...newTask.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    if (newTask.tags) {
      setNewTask({ ...newTask, tags: newTask.tags.filter((t) => t !== tag) });
    }
  };

  const addSubtask = (title: string) => {
    if (title.trim() && newTask.subtasks) {
      setNewTask({
        ...newTask,
        subtasks: [...newTask.subtasks, { id: Date.now().toString(), title: title.trim(), completed: false }],
      });
    }
  };

  const toggleSubtask = (subtaskId: string) => {
    if (newTask.subtasks) {
      setNewTask({
        ...newTask,
        subtasks: newTask.subtasks.map((st) =>
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        ),
      });
    }
  };

  const renderHome = () => (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}! 👋</h1>
          <p className="text-slate-500 dark:text-slate-400">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        <button
          onClick={() => appData.updateSettings({ darkMode: !appData.settings.darkMode })}
          className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          {appData.settings.darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>
      </div>

      {/* Quote Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white">
        <p className="text-sm font-medium opacity-90">{getDailyQuote()}</p>
      </div>

      {/* Enhanced Stats with API data */}
      {stats && (
        <div className="p-4 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-100 dark:border-green-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-green-900 dark:text-green-100">📊 Your Progress</h3>
            <span className="text-xs text-green-600 dark:text-green-400">{stats.completionRate}% Complete</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.totalStreaks}</p>
              <p className="text-xs text-green-600 dark:text-green-400">Total Streaks</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.totalGoals}</p>
              <p className="text-xs text-green-600 dark:text-green-400">Active Goals</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.avgGoalProgress}%</p>
              <p className="text-xs text-green-600 dark:text-green-400">Avg Progress</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{completedTodayTasks.length}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-orange-500" />
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{todayTasks.length}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Pending</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-5 h-5 text-red-500" />
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {activeHabits.reduce((max, h) => Math.max(max, h.streak), 0)}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Best Streak</p>
        </div>
      </div>

      {/* Today's Tasks */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Today's Tasks</h2>
          <button onClick={() => setActiveTab('tasks')} className="text-sm text-violet-600 dark:text-violet-400 font-medium">
            See all
          </button>
        </div>
        <div className="space-y-2">
          {todayTasks.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50">
              <CheckCircle2 className="w-12 h-12 mx-auto text-green-500 mb-2" />
              <p className="text-slate-500 dark:text-slate-400">No pending tasks for today!</p>
            </div>
          ) : (
            todayTasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
              >
                <button
                  onClick={() => appData.toggleTask(task.id)}
                  className="flex-shrink-0"
                >
                  <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-violet-500 transition-colors" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">{task.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                    {task.dueTime && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">{task.dueTime}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Active Habits */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Habits</h2>
          <button onClick={() => setActiveTab('habits')} className="text-sm text-violet-600 dark:text-violet-400 font-medium">
            See all
          </button>
        </div>
        <div className="space-y-2">
          {activeHabits.slice(0, 3).map((habit) => {
            const isCompletedToday = getHabitCompletionStatus(habit, new Date());
            return (
              <div
                key={habit.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
              >
                <button
                  onClick={() => appData.toggleHabitCompletion(habit.id, format(new Date(), 'yyyy-MM-dd'))}
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isCompletedToday
                      ? 'bg-green-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                  }`}
                  style={{ backgroundColor: isCompletedToday ? undefined : habit.color + '20' }}
                >
                  {isCompletedToday ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </button>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{habit.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    🔥 {habit.streak} day streak
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Deadlines */}
      {upcomingDeadlines.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming</h2>
          </div>
          <div className="space-y-2">
            {upcomingDeadlines.slice(0, 3).map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: appData.categories.find((c) => c.name === task.category)?.color || '#6B7280' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">{task.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Due {format(parseISO(task.dueDate!), 'MMM d')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tasks</h1>
        <button
          onClick={() => { setEditingItem(null); setShowModal('task'); }}
          className="p-2 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
          />
        </div>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white text-sm"
        >
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <ListTodo className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 dark:text-slate-400">No tasks found</p>
            <button
              onClick={() => setShowModal('task')}
              className="mt-3 text-violet-600 dark:text-violet-400 font-medium"
            >
              Create your first task
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm transition-all ${
                task.completed ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => appData.toggleTask(task.id)}
                  className="flex-shrink-0 mt-0.5"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-violet-500 transition-colors" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {task.category}
                    </span>
                    {task.dueDate && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(parseISO(task.dueDate), 'MMM d')}
                      </span>
                    )}
                    {task.subtasks && task.subtasks.length > 0 && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {task.subtasks.filter((st) => st.completed).length}/{task.subtasks.length} subtasks
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setEditingItem(task); setShowModal('task'); }}
                    className="p-1 text-slate-400 hover:text-violet-500 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this task?')) {
                        appData.deleteTask(task.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderGoals = () => (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Goals</h1>
        <button
          onClick={() => { setEditingItem(null); setShowModal('goal'); }}
          className="p-2 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        {appData.goals.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <Target className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 dark:text-slate-400">No goals yet</p>
            <button
              onClick={() => setShowModal('goal')}
              className="mt-3 text-violet-600 dark:text-violet-400 font-medium"
            >
              Create your first goal
            </button>
          </div>
        ) : (
          appData.goals.map((goal) => (
            <div key={goal.id} className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{goal.title}</h3>
                  {goal.description && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{goal.description}</p>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setEditingItem(goal); setShowModal('goal'); }}
                    className="p-1 text-slate-400 hover:text-violet-500 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this goal?')) {
                        appData.deleteGoal(goal.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Progress</span>
                  <span className="font-medium text-violet-600 dark:text-violet-400">{goal.progress}%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-indigo-600 transition-all duration-500"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>

              {/* Milestones */}
              {goal.milestones && goal.milestones.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Milestones</p>
                  {goal.milestones.map((milestone) => (
                    <div key={milestone.id} className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const updatedMilestones = goal.milestones.map((m) =>
                            m.id === milestone.id ? { ...m, completed: !m.completed } : m
                          );
                          const completedCount = updatedMilestones.filter((m) => m.completed).length;
                          const newProgress = Math.round((completedCount / updatedMilestones.length) * 100);
                          appData.updateGoal(goal.id, { milestones: updatedMilestones as any });
                          appData.updateGoalProgress(goal.id, newProgress);
                        }}
                        className="flex-shrink-0"
                      >
                        {milestone.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                        )}
                      </button>
                      <span className={`text-sm ${milestone.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {milestone.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {goal.targetDate && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Target: {format(parseISO(goal.targetDate), 'MMM d, yyyy')}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderHabits = () => (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Habits</h1>
        <button
          onClick={() => { setEditingItem(null); setShowModal('habit'); }}
          className="p-2 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {appData.habits.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <Repeat className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 dark:text-slate-400">No habits tracked yet</p>
            <button
              onClick={() => setShowModal('habit')}
              className="mt-3 text-violet-600 dark:text-violet-400 font-medium"
            >
              Start building habits
            </button>
          </div>
        ) : (
          appData.habits.map((habit) => {
            const isCompletedToday = getHabitCompletionStatus(habit, new Date());
            return (
              <div key={habit.id} className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => appData.toggleHabitCompletion(habit.id, format(new Date(), 'yyyy-MM-dd'))}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isCompletedToday
                          ? 'text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                      }`}
                      style={{ backgroundColor: isCompletedToday ? habit.color : undefined }}
                    >
                      {isCompletedToday ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                    </button>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{habit.title}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        🔥 {habit.streak} day streak • {habit.type === 'daily' ? 'Daily' : 'Temporary'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => { setEditingItem(habit); setShowModal('habit'); }}
                      className="p-1 text-slate-400 hover:text-violet-500 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete this habit?')) {
                          appData.deleteHabit(habit.id);
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekly Calendar */}
                <div className="flex gap-1 mt-3">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const date = addDays(startOfWeek(new Date()), i);
                    const isCompleted = getHabitCompletionStatus(habit, date);
                    const isTodayDate = isToday(date);
                    return (
                      <div
                        key={i}
                        className={`flex-1 h-8 rounded-lg flex items-center justify-center text-xs font-medium transition-all ${
                          isCompleted
                            ? 'text-white'
                            : isTodayDate
                            ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-400'
                        }`}
                        style={{ backgroundColor: isCompleted ? habit.color : undefined }}
                      >
                        {format(date, 'EEE')[0]}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderCalendar = () => {
    const monthStart = startOfMonth(selectedDate);
    const monthEnd = endOfMonth(selectedDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDay = days[0].getDay();

    const getEventsForDay = (date: Date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayTasks = appData.tasks.filter((t) => t.dueDate === dateStr);
      const dayHabits = appData.habits.filter((h) => h.completedDates.includes(dateStr));
      return { tasks: dayTasks, habits: dayHabits };
    };

    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calendar</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDate(subMonths(selectedDate, 1))}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
            <span className="font-semibold text-slate-900 dark:text-white min-w-[150px] text-center">
              {format(selectedDate, 'MMMM yyyy')}
            </span>
            <button
              onClick={() => setSelectedDate(addMonths(selectedDate, 1))}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-xs font-medium text-slate-500 dark:text-slate-400 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {days.map((day) => {
            const events = getEventsForDay(day);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`aspect-square rounded-xl p-1 flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-violet-600 text-white'
                    : isTodayDate
                    ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400'
                    : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <span className="text-sm font-medium">{format(day, 'd')}</span>
                {(events.tasks.length > 0 || events.habits.length > 0) && (
                  <div className="flex gap-0.5 mt-1">
                    {events.tasks.length > 0 && (
                      <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-violet-500'}`} />
                    )}
                    {events.habits.length > 0 && (
                      <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-green-500'}`} />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Day Events */}
        <div className="mt-4">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
            {format(selectedDate, 'EEEE, MMMM d')}
          </h3>
          {(() => {
            const events = getEventsForDay(selectedDate);
            if (events.tasks.length === 0 && events.habits.length === 0) {
              return (
                <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-slate-500 dark:text-slate-400">No events for this day</p>
                </div>
              );
            }
            return (
              <div className="space-y-2">
                {events.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                    )}
                    <span className={`flex-1 ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {task.title}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
                {events.habits.map((habit) => (
                  <div
                    key={habit.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: habit.color }}>
                      <Repeat className="w-3 h-3 text-white" />
                    </div>
                    <span className="flex-1 text-slate-900 dark:text-white">{habit.title}</span>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
    );
  };

  const renderNotes = () => (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notes & Journal</h1>
        <button
          onClick={() => { setEditingItem(null); setShowModal('note'); }}
          className="p-2 rounded-full bg-violet-600 text-white hover:bg-violet-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {appData.notes.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <Notebook className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 dark:text-slate-400">No notes yet</p>
            <button
              onClick={() => setShowModal('note')}
              className="mt-3 text-violet-600 dark:text-violet-400 font-medium"
            >
              Create your first note
            </button>
          </div>
        ) : (
          appData.notes.map((note) => {
            const MoodIcon = moodIcons[note.mood || 'neutral'];
            return (
              <div key={note.id} className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{note.title}</h3>
                    {note.mood && (
                      <MoodIcon className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setEditingItem(note); setShowModal('note'); }}
                      className="p-1 text-slate-400 hover:text-violet-500 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => appData.deleteNote(note.id)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3">{note.content}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                  {format(parseISO(note.createdAt), 'MMM d, yyyy')}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderTimer = () => {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    
    return (
      <div className="space-y-8 flex flex-col items-center justify-center min-h-[60vh] pb-24">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Focus session</h1>
          <p className="text-slate-500 dark:text-slate-400">
            {timerType === 'focus' ? 'Time to deep work' : 'Take a well-deserved break'}
          </p>
        </div>

        {/* Timer Circle */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-slate-100 dark:text-slate-800"
            />
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray={754}
              strokeDashoffset={754 * (1 - timerSeconds / (timerType === 'focus' ? 25 * 60 : 5 * 60))}
              strokeLinecap="round"
              className={`transition-all duration-1000 ${timerType === 'focus' ? 'text-violet-600' : 'text-green-500'}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold text-slate-900 dark:text-white tabular-nums">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </span>
            <span className="text-sm font-medium text-slate-400 mt-2 uppercase tracking-widest">
              {timerType}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => {
              setTimerSeconds(timerType === 'focus' ? 25 * 60 : 5 * 60);
              setTimerActive(false);
            }}
            className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
          >
            <Repeat className="w-6 h-6" />
          </button>
          
          <button
            onClick={() => setTimerActive(!timerActive)}
            className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-transform active:scale-90 ${
              timerActive ? 'bg-orange-500' : 'bg-violet-600'
            }`}
          >
            {timerActive ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 translate-x-0.5">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            onClick={() => {
                const nextType = timerType === 'focus' ? 'break' : 'focus';
                setTimerType(nextType);
                setTimerSeconds(nextType === 'focus' ? 25 * 60 : 5 * 60);
                setTimerActive(false);
            }}
            className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Task Selection */}
        <div className="w-full max-w-sm">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 block text-center">Focus Task</label>
            <div className="space-y-2">
                {appData.tasks.filter(t => !t.completed).slice(0, 3).map(task => (
                    <button 
                        key={task.id}
                        className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-left flex items-center gap-3 hover:border-violet-500 transition-colors group"
                        onClick={() => {
                             // Maybe add logic to mark task as focussed
                        }}
                    >
                        <div className={`w-2 h-2 rounded-full ${priorityColors[task.priority].split(' ')[0]}`} />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 flex-1 truncate">{task.title}</span>
                        <Zap className="w-4 h-4 text-slate-300 group-hover:text-yellow-500" />
                    </button>
                ))}
                {appData.tasks.filter(t => !t.completed).length === 0 && (
                    <p className="text-sm text-slate-500 text-center italic">No pending tasks to focus on.</p>
                )}
            </div>
        </div>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-4 pb-24">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>

      {/* Appearance */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5" />
          Appearance
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {appData.settings.darkMode ? (
                <Moon className="w-5 h-5 text-slate-400" />
              ) : (
                <Sun className="w-5 h-5 text-slate-400" />
              )}
              <span className="text-slate-700 dark:text-slate-300">Dark Mode</span>
            </div>
            <button
              onClick={() => appData.updateSettings({ darkMode: !appData.settings.darkMode })}
              className={`w-12 h-6 rounded-full transition-colors ${
                appData.settings.darkMode ? 'bg-violet-600' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  appData.settings.darkMode ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-slate-400" />
              <span className="text-slate-700 dark:text-slate-300">Font Size</span>
            </div>
            <select
              value={appData.settings.fontSize}
              onChange={(e) => appData.updateSettings({ fontSize: e.target.value as any })}
              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Security
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {appData.settings.appLock ? (
                <Lock className="w-5 h-5 text-slate-400" />
              ) : (
                <Unlock className="w-5 h-5 text-slate-400" />
              )}
              <span className="text-slate-700 dark:text-slate-300">App Lock</span>
            </div>
            <button
              onClick={() => {
                if (appData.settings.appLock) {
                  appData.updateSettings({ appLock: false, pin: undefined });
                } else {
                  const newPin = prompt('Set a 4-digit PIN:');
                  if (newPin && /^\d{4}$/.test(newPin)) {
                    appData.updateSettings({ appLock: true, pin: newPin });
                  } else if (newPin) {
                    alert('PIN must be 4 digits');
                  }
                }
              }}
              className={`w-12 h-6 rounded-full transition-colors ${
                appData.settings.appLock ? 'bg-violet-600' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  appData.settings.appLock ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notifications
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-slate-400" />
              <span className="text-slate-700 dark:text-slate-300">Enable Notifications</span>
            </div>
            <button
              onClick={() => appData.updateSettings({ notifications: !appData.settings.notifications })}
              className={`w-12 h-6 rounded-full transition-colors ${
                appData.settings.notifications ? 'bg-violet-600' : 'bg-slate-200 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  appData.settings.notifications ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">About FocusFlow</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Version 2.0.0 - Network Edition
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          A premium productivity app with real-time sync across all your devices.
        </p>
      </div>

      {/* Export/Import */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Folder className="w-5 h-5" />
          Backup & Restore
        </h3>
        <div className="space-y-3">
          <button
            onClick={handleExportData}
            className="w-full py-3 px-4 rounded-lg bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 font-medium hover:bg-violet-200 dark:hover:bg-violet-900/50 transition-colors flex items-center justify-center gap-2"
          >
            <Folder className="w-4 h-4" />
            Export Data (Backup)
          </button>
          <label className="w-full block">
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
            />
            <div className="w-full py-3 px-4 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-medium hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors flex items-center justify-center gap-2 cursor-pointer">
              <Folder className="w-4 h-4" />
              Import Data (Restore)
            </div>
          </label>
        </div>
      </div>

      {/* Data Management */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Folder className="w-5 h-5" />
          Data Management
        </h3>
        <button
          onClick={() => {
            if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="w-full py-2 px-4 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
        >
          Clear All Data
        </button>
      </div>

      {/* Manual Install (Special for Mobile) */}
      {showInstallBtn && (
        <div className="p-4 rounded-xl bg-violet-600 shadow-lg text-white">
          <h3 className="font-bold flex items-center gap-2 mb-2">
            <Download className="w-5 h-5" />
            Install FocusFlow
          </h3>
          <p className="text-xs text-violet-100 mb-4">
            Install this app on your phone to use it locally anytime, even without internet.
          </p>
          <button
            onClick={handleInstallClick}
            className="w-full py-2 bg-white text-violet-600 font-bold rounded-lg shadow-sm active:scale-95 transition-transform"
          >
            Get the App Now 🚀
          </button>
        </div>
      )}
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;

    const itemToEdit = editingItem;

    if (showModal === 'task') {
      if (itemToEdit) {
        setNewTask(itemToEdit);
      }
      return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-900 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {itemToEdit ? 'Edit Task' : 'New Task'}
              </h2>
              <button onClick={() => { setShowModal(null); setEditingItem(null); setNewTask({ title: '', description: '', priority: 'medium', category: 'Work', tags: [], subtasks: [] }); }} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="Task title"
                value={newTask.title || ''}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
              />
              <textarea
                placeholder="Description (optional)"
                value={newTask.description || ''}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400 resize-none"
                rows={3}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Category</label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                  >
                    {['Work', 'Study', 'Health', 'Personal', 'Finance', 'Other'].map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Due Date</label>
                  <input
                    type="date"
                    value={newTask.dueDate || ''}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Time</label>
                  <input
                    type="time"
                    value={newTask.dueTime || ''}
                    onChange={(e) => setNewTask({ ...newTask, dueTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Tags</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add tag"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
                  />
                  <button
                    onClick={addTag}
                    className="px-4 py-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700 transition-colors"
                  >
                    Add
                  </button>
                </div>
                {newTask.tags && newTask.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {newTask.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1"
                      >
                        {tag}
                        <button onClick={() => removeTag(tag)} className="hover:text-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Subtasks</label>
                {newTask.subtasks && newTask.subtasks.map((subtask) => (
                  <div key={subtask.id} className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={subtask.completed}
                      onChange={() => toggleSubtask(subtask.id)}
                      className="w-4 h-4 rounded"
                    />
                    <span className={`flex-1 text-sm ${subtask.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {subtask.title}
                    </span>
                    <button
                      onClick={() => setNewTask({ ...newTask, subtasks: newTask.subtasks?.filter((st) => st.id !== subtask.id) })}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add subtask"
                    id="subtask-input"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addSubtask((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                  />
                </div>
              </div>
              <button
                onClick={() => {
                  if (itemToEdit) {
                    appData.updateTask(itemToEdit.id, newTask as Task);
                  } else {
                    handleAddTask();
                  }
                }}
                className="w-full py-3 px-4 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
              >
                {itemToEdit ? 'Update Task' : 'Create Task'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (showModal === 'goal') {
      if (itemToEdit) {
        setNewGoal(itemToEdit);
      }
      return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-900 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {itemToEdit ? 'Edit Goal' : 'New Goal'}
              </h2>
              <button onClick={() => { setShowModal(null); setEditingItem(null); setNewGoal({ title: '', description: '', category: 'Work', milestones: [], linkedTaskIds: [] }); }} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="Goal title"
                value={newGoal.title || ''}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
              />
              <textarea
                placeholder="Description (optional)"
                value={newGoal.description || ''}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400 resize-none"
                rows={3}
              />
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Category</label>
                <select
                  value={newGoal.category}
                  onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                >
                  {['Work', 'Study', 'Health', 'Personal', 'Finance', 'Other'].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Target Date</label>
                <input
                  type="date"
                  value={newGoal.targetDate || ''}
                  onChange={(e) => setNewGoal({ ...newGoal, targetDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Milestones</label>
                {newGoal.milestones && newGoal.milestones.map((milestone: any, idx: number) => (
                  <div key={milestone.id || idx} className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={milestone.completed}
                      onChange={() => {
                        const updated = newGoal.milestones?.map((m: any, i: number) =>
                          i === idx ? { ...m, completed: !m.completed } : m
                        );
                        setNewGoal({ ...newGoal, milestones: updated });
                      }}
                      className="w-4 h-4 rounded"
                    />
                    <span className={`flex-1 text-sm ${milestone.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                      {milestone.title}
                    </span>
                    <button
                      onClick={() => setNewGoal({ ...newGoal, milestones: newGoal.milestones?.filter((_: any, i: number) => i !== idx) })}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => setNewGoal({ ...newGoal, milestones: [...(newGoal.milestones || []), { id: Date.now().toString(), title: 'New milestone', completed: false }] })}
                  className="text-sm text-violet-600 dark:text-violet-400 font-medium"
                >
                  + Add milestone
                </button>
              </div>
              <button
                onClick={() => {
                  if (itemToEdit) {
                    appData.updateGoal(itemToEdit.id, newGoal as Goal);
                  } else {
                    handleAddGoal();
                  }
                }}
                className="w-full py-3 px-4 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
              >
                {itemToEdit ? 'Update Goal' : 'Create Goal'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (showModal === 'habit') {
      if (itemToEdit) {
        setNewHabit(itemToEdit);
      }
      return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-900 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {itemToEdit ? 'Edit Habit' : 'New Habit'}
              </h2>
              <button onClick={() => { setShowModal(null); setEditingItem(null); setNewHabit({ title: '', description: '', type: 'daily', frequency: 1, color: '#3B82F6' }); }} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="Habit title"
                value={newHabit.title || ''}
                onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
              />
              <textarea
                placeholder="Description (optional)"
                value={newHabit.description || ''}
                onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400 resize-none"
                rows={2}
              />
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Type</label>
                <select
                  value={newHabit.type}
                  onChange={(e) => setNewHabit({ ...newHabit, type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                >
                  <option value="daily">Daily</option>
                  <option value="temporary">Temporary</option>
                </select>
              </div>
              {newHabit.type === 'temporary' && (
                <div>
                  <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">End Date</label>
                  <input
                    type="date"
                    value={newHabit.endDate || ''}
                    onChange={(e) => setNewHabit({ ...newHabit, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
                  />
                </div>
              )}
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Color</label>
                <div className="flex gap-2">
                  {['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'].map((color) => (
                    <button
                      key={color}
                      onClick={() => setNewHabit({ ...newHabit, color })}
                      className={`w-8 h-8 rounded-full ${newHabit.color === color ? 'ring-2 ring-offset-2 ring-slate-400' : ''}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <button
                onClick={() => {
                  if (itemToEdit) {
                    appData.updateHabit(itemToEdit.id, newHabit as Habit);
                  } else {
                    handleAddHabit();
                  }
                }}
                className="w-full py-3 px-4 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
              >
                {itemToEdit ? 'Update Habit' : 'Create Habit'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (showModal === 'note') {
      if (itemToEdit) {
        setNewNote(itemToEdit);
      }
      return (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-900 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {itemToEdit ? 'Edit Note' : 'New Note'}
              </h2>
              <button onClick={() => { setShowModal(null); setEditingItem(null); setNewNote({ title: '', content: '', mood: 'neutral' }); }} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <input
                type="text"
                placeholder="Note title"
                value={newNote.title || ''}
                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400"
              />
              <textarea
                placeholder="Write your note..."
                value={newNote.content || ''}
                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-none focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white placeholder-slate-400 resize-none"
                rows={8}
              />
              <div>
                <label className="text-sm text-slate-500 dark:text-slate-400 mb-2 block">Mood</label>
                <div className="flex gap-2">
                  {(['happy', 'excited', 'calm', 'neutral', 'sad', 'stressed'] as MoodType[]).map((mood) => {
                    const MoodIcon = moodIcons[mood];
                    return (
                      <button
                        key={mood}
                        onClick={() => setNewNote({ ...newNote, mood })}
                        className={`p-2 rounded-lg ${newNote.mood === mood ? 'bg-violet-100 dark:bg-violet-900/30' : 'bg-slate-100 dark:bg-slate-800'}`}
                      >
                        <MoodIcon className={`w-5 h-5 ${newNote.mood === mood ? 'text-violet-600' : 'text-slate-400'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => {
                  if (itemToEdit) {
                    appData.updateNote(itemToEdit.id, newNote as Note);
                  } else {
                    handleAddNote();
                  }
                }}
                className="w-full py-3 px-4 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
              >
                {itemToEdit ? 'Update Note' : 'Create Note'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderAppLock = () => {
    if (!showAppLock) return null;
    return (
      <div className="fixed inset-0 bg-slate-900 flex items-center justify-center z-50">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto text-violet-500 mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">
            {isFirstRun ? 'Set Up Security PIN' : 'Enter PIN'}
          </h2>
          <p className="text-slate-400 mb-6">
            {isFirstRun 
              ? 'Create a 4-digit PIN to secure your app' 
              : 'Unlock FocusFlow'}
          </p>
          {pinError && (
            <p className="text-red-400 mb-4 text-sm font-semibold animate-pulse">
              {pinError}
            </p>
          )}
          <div className="flex gap-3 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-semibold transition-colors ${
                  pinInput.length > i
                    ? 'border-violet-500 bg-violet-500/20 text-white'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                } ${pinError ? 'animate-shake border-red-500' : ''}`}
              >
                {pinInput[i] ? '●' : ''}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => setPinInput((prev) => (prev.length < 4 ? prev + num : prev))}
                className="w-16 h-16 rounded-xl bg-slate-800 text-white text-xl font-semibold hover:bg-slate-700 transition-colors active:scale-95"
              >
                {num}
              </button>
            ))}
            <div />
            <button
              onClick={() => setPinInput((prev) => (prev.length < 4 ? prev + '0' : prev))}
              className="w-16 h-16 rounded-xl bg-slate-800 text-white text-xl font-semibold hover:bg-slate-700 transition-colors active:scale-95"
            >
              0
            </button>
            <button
              onClick={() => setPinInput('')}
              className="w-16 h-16 rounded-xl bg-slate-800 text-red-400 text-sm font-semibold hover:bg-slate-700 transition-colors active:scale-95"
            >
              Clear
            </button>
          </div>
          {!isFirstRun && (
            <p className="mt-8 text-xs text-slate-500 max-w-xs mx-auto">
              Forgotten your PIN? <br/>
              <span className="text-slate-600 dark:text-slate-400">
                Delete 'focusflow.db' in the app folder to reset all data and security.
              </span>
            </p>
          )}
          {isFirstRun && (
            <p className="mt-4 text-xs text-slate-500 max-w-xs mx-auto italic">
              Remember this PIN - you'll need it every time you open FocusFlow.
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      {/* Loading Screen */}
      {appData.loading && (
        <div className="fixed inset-0 bg-slate-900 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-white">Loading FocusFlow...</h2>
          </div>
        </div>
      )}

      {/* App Lock */}
      {!appData.loading && renderAppLock()}

      {/* Main Content */}
      {!showAppLock && !appData.loading && (
        <>
          <div className="max-w-lg mx-auto px-4 py-6">
            {activeTab === 'home' && renderHome()}
            {activeTab === 'tasks' && renderTasks()}
            {activeTab === 'goals' && renderGoals()}
            {activeTab === 'habits' && renderHabits()}
            {activeTab === 'calendar' && renderCalendar()}
            {activeTab === 'timer' && renderTimer()}
            {activeTab === 'notes' && renderNotes()}
            {activeTab === 'settings' && renderSettings()}
          </div>

          {/* Data Sync Pill */}
          {lastSaved && (
              <div className="fixed top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-green-500/90 text-white text-[10px] font-bold rounded-full shadow-lg z-50 animate-bounce">
                  CHANGES SAVED
              </div>
          )}

          {/* Floating Quick Add (FAB) */}
          <div className="fixed bottom-24 right-6 z-40">
              <button 
                  onClick={() => setShowQuickAdd(!showQuickAdd)}
                  className={`w-14 h-14 rounded-full bg-violet-600 text-white shadow-xl flex items-center justify-center transition-transform active:scale-95 ${showQuickAdd ? 'rotate-45 bg-red-500' : ''}`}
              >
                  <Plus className="w-8 h-8" />
              </button>
              
              {showQuickAdd && (
                  <div className="absolute bottom-16 right-0 space-y-2">
                      <button onClick={() => { setShowQuickAdd(false); setShowModal('task'); }} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg text-slate-700 dark:text-white whitespace-nowrap animate-slide-up">
                          <ListTodo className="w-4 h-4 text-violet-500" />
                          <span className="text-sm font-medium">Add Task</span>
                      </button>
                      <button onClick={() => { setShowQuickAdd(false); setShowModal('habit'); }} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg text-slate-700 dark:text-white whitespace-nowrap animate-slide-up animation-delay-75">
                          <Repeat className="w-4 h-4 text-green-500" />
                          <span className="text-sm font-medium">Add Habit</span>
                      </button>
                      <button onClick={() => { setShowQuickAdd(false); setShowModal('note'); }} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg text-slate-700 dark:text-white whitespace-nowrap animate-slide-up animation-delay-150">
                          <Notebook className="w-4 h-4 text-blue-500" />
                          <span className="text-sm font-medium">Add Note</span>
                      </button>
                  </div>
              )}
          </div>

          {/* Bottom Navigation */}
          <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-4 py-2 safe-area-pb">
            <div className="max-w-lg mx-auto flex items-center justify-around">
              {[
                { id: 'home', icon: Home, label: 'Home' },
                { id: 'tasks', icon: ListTodo, label: 'Tasks' },
                { id: 'timer', icon: Clock, label: 'Focus' },
                { id: 'habits', icon: Repeat, label: 'Habit' },
                { id: 'goals', icon: Target, label: 'Goal' },
                { id: 'notes', icon: Notebook, label: 'Note' },
                { id: 'settings', icon: Settings, label: 'Set' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as Tab)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    activeTab === item.id
                      ? 'text-violet-600 dark:text-violet-400 scale-110'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Modals */}
          {renderModal()}

          {/* Daily Briefing Alert */}
          {showDailyBriefing && (
             <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-6 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-fade-in">
                   <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                         <Target className="w-6 h-6 text-violet-600" />
                      </div>
                      <div>
                         <h2 className="text-xl font-bold text-slate-900 dark:text-white">Daily Review</h2>
                         <p className="text-sm text-slate-500">You have goals due today!</p>
                      </div>
                   </div>
                   
                   <div className="space-y-3 mb-6">
                      {todaysGoals.map(goal => (
                         <div key={goal.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{goal.title}</p>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2">
                               <div className="bg-violet-600 h-full rounded-full" style={{ width: `${goal.progress}%` }} />
                            </div>
                         </div>
                      ))}
                   </div>
                   
                   <button 
                      onClick={() => setShowDailyBriefing(false)}
                      className="w-full py-3 rounded-xl bg-violet-600 text-white font-bold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-500/30"
                   >
                      Let's Crush It! 🚀
                   </button>
                </div>
             </div>
          )}
        </>
      )}
    </div>
  );
}
