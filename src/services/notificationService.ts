import { Task, Habit, Goal } from '../types';

// Notification Service for FocusFlow
class NotificationService {
  constructor() {
    this.checkPermission();
  }

  async checkPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  async sendNotification(title: string, options: NotificationOptions = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/icon.png',
        badge: '/icon.png',
        ...options
      });
      
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
      
      return notification;
    }
  }

  checkTaskReminders(tasks: Task[]) {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const today = now.toISOString().split('T')[0];

    tasks.forEach(task => {
      if (task.completed || !task.dueDate) return;

      if (task.dueDate === today) {
        if (task.dueTime) {
          const [hoursStr, minutesStr] = task.dueTime.split(':');
          const hours = parseInt(hoursStr, 10);
          const minutes = parseInt(minutesStr, 10);
          const taskTime = hours * 60 + minutes;
          
          if (Math.abs(taskTime - currentTime) <= 15 && taskTime >= currentTime) {
            this.sendNotification(`⏰ Task Reminder: ${task.title}`, {
              body: `Due at ${task.dueTime}`,
              tag: `task-${task.id}`,
              requireInteraction: true
            });
          }
        }
      }
    });
  }

  checkHabitReminders(habits: Habit[]) {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const today = now.toISOString().split('T')[0];

    habits.forEach(habit => {
      if (habit.completedDates.includes(today)) return;

      if (habit.reminderTime) {
        const [hoursStr, minutesStr] = habit.reminderTime.split(':');
        const hours = parseInt(hoursStr, 10);
        const minutes = parseInt(minutesStr, 10);
        const habitTime = hours * 60 + minutes;
        
        if (Math.abs(habitTime - currentTime) <= 5 && habitTime <= currentTime) {
          this.sendNotification(`🔥 Habit Reminder: ${habit.title}`, {
            body: `Keep your ${habit.streak} day streak going!`,
            tag: `habit-${habit.id}`,
            requireInteraction: true
          });
        }
      }
    });
  }

  checkGoalReminders(goals: Goal[]) {
    const today = new Date().toISOString().split('T')[0];

    goals.forEach(goal => {
      if (goal.progress >= 100 || !goal.targetDate) return;

      if (goal.targetDate === today) {
        this.sendNotification(`🎯 Goal Deadline: ${goal.title}`, {
          body: `Today is the target date! Finish those last milestones.`,
          tag: `goal-${goal.id}`,
          requireInteraction: true
        });
      }
    });
  }
}

export const notificationService = new NotificationService();
