# 🚀 FocusFlow - Ultimate Productivity Tracker

**Version 2.1.0 - Smart Edition**

The most powerful, feature-rich productivity app with real-time sync, smart notifications, and auto-start!

---

## ✨ NEW in Version 2.1!

### 🗑️ **Complete Delete Functionality**
- ✅ Delete tasks with confirmation
- ✅ Delete goals with confirmation  
- ✅ Delete habits with confirmation
- ✅ Delete notes instantly
- **No more cluttered lists!**

### 🔔 **Smart Push Notifications**
- ✅ Task reminders 15 minutes before due time
- ✅ Habit reminders at set times
- ✅ Overdue task notifications
- ✅ Keep your streak notifications
- **Never miss anything important!**

### 🚀 **Auto-Start on Windows**
- ✅ Start automatically when laptop boots
- ✅ Silent background startup
- ✅ One-click setup script
- **Always ready when you are!**

---

## 🎯 Complete Feature List

### 🌐 **Multi-Device Sync**
- **SQLite Database**: All your data is stored in a real database (not just browser storage)
- **Multi-Device Support**: Access from your phone, tablet, laptop - all on the same network
- **Live Updates**: Add a task on your phone, see it instantly on your computer!

### 🔒 **Security & Privacy**
- **App Lock**: Auto-locks after 1 minute of inactivity
- **PIN Protection**: 4-digit PIN with keyboard support
- **Instant Unlock**: Type your PIN and it unlocks automatically (no button needed!)

### 📈 **Smart Statistics Dashboard**
- **Real-time Analytics**: See your completion rate, streaks, and progress
- **Visual Progress**: Beautiful charts showing your productivity trends
- **Motivational Insights**: Daily completion stats and goal tracking

### 💾 **Backup & Restore**
- **Export Data**: Download all your data as JSON backup
- **Import Data**: Restore from backup anytime
- **Zero Data Loss**: Your productivity journey is always safe

### 🎨 **Beautiful UI**
- **Dark Mode**: Easy on the eyes, works automatically
- **Responsive Design**: Perfect on any screen size
- **Smooth Animations**: Delightful micro-interactions
- **Modern Design**: Clean, minimal, and professional

### 📝 **Complete Task Management**
- ✅ **Tasks with Priorities**: Low, Medium, High
- 📅 **Due Dates & Times**: Never miss a deadline
- 🏷️ **Categories & Tags**: Organize your way
- 📋 **Subtasks**: Break down complex tasks
- 🔁 **Recurring Tasks**: Daily, weekly, monthly patterns

### 🎯 **Goal Tracking**
- 📊 **Progress Tracking**: 0-100% completion
- 🎖️ **Milestones**: Break goals into achievable steps
- 🔗 **Link Tasks**: Connect tasks to goals
- 📈 **Visual Progress**: See how close you are

### 🔥 **Habit Tracking**
- 🔄 **Daily Habits**: Build consistency
- 📆 **Streak Counter**: See your longest streaks
- 🎨 **Color Coding**: Visual organization
- ⏰ **Reminders**: Set reminder times

### 📔 **Notes & Journaling**
- ✍️ **Rich Notes**: Capture thoughts and ideas
- 😊 **Mood Tracking**: Log your emotional state
- 🔗 **Link to Tasks/Goals**: Keep context
- 🔒 **Private Notes**: Mark notes as private

### 🔔 **Smart Notifications**
- 🌐 **Browser Notifications**: Get reminders
- ⏰ **Task Reminders**: Never forget important tasks
- 🔥 **Habit Reminders**: Build those streaks

### 🌈 **Eco-Friendly**
- ⚡ **Lightweight**: Fast and efficient
- 🌙 **Dark Mode**: Reduces eye strain and power usage
- 💚 **Minimal Design**: Less clutter, more focus

---

## 🚀 Quick Setup

### **Step 1: First Time Setup**
1. **Double-click** `run-local.bat` (Windows)
2. Wait for both servers to start
3. Open **http://localhost:5175/**

### **Step 2: Enable Auto-Start (Optional)**
1. **Double-click** `setup-autostart.bat`
2. Click "Yes" when prompted
3. Done! FocusFlow will start automatically with Windows

### **Step 3: Enable Notifications**
1. Open the app
2. Go to **Settings** → **Notifications**
3. Toggle ON
4. Allow browser notifications when prompted

---

## 🔔 Smart Notification System

### **Task Reminders**
- **15 minutes before** due time
- **Morning reminder** for today's tasks (9:00 AM)
- **Overdue alerts** for missed deadlines

### **Habit Reminders**
- **Exact time** reminders (if set)
- **Streak motivation** messages
- **Completion celebration** notifications

### **Setup Reminders:**
1. **For Tasks:** Set due date + time when creating task
2. **For Habits:** Set reminder time in habit settings
3. **Enable:** Settings → Notifications → ON

---

## 🗑️ Delete Items Easily

Every item now has a delete button:
- **Tasks:** Click trash icon → Confirm
- **Goals:** Click trash icon → Confirm
- **Habits:** Click trash icon → Confirm
- **Notes:** Click trash icon (instant delete)

**Tip:** All deletions are permanent and sync across devices!

---

## 🚀 Auto-Start Setup

### **To Enable Auto-Start:**
- Node.js (v16 or higher)
- NPM (comes with Node.js)

### Installation

1. **Navigate to the project folder:**
   ```bash
   cd build-focusflow-productivity-app
   ```

2. **Install dependencies** (only needed once):
   ```bash
   npm install
   ```

### Running the App

#### **On Windows:**
Simply **double-click** `run-local.bat`

#### **On Mac/Linux/Git Bash:**
```bash
bash run-local.sh
```

### Access the App

Once started, you'll see:
```
✅ Backend server running on http://localhost:3001
📡 Network access enabled

VITE ready!
➜  Local:   http://localhost:5175/
➜  Network: http://192.168.1.35:5175/
```

#### **From Your Computer:**
Open: `http://localhost:5175/`

#### **From Your Phone/Tablet:**
Open: `http://192.168.1.35:5175/` (use YOUR network IP shown in terminal)

---

## 🎯 How to Use

### 1️⃣ **First Time Setup**
- Open the app in your browser
- Explore the beautiful interface
- No login required!

### 2️⃣ **Set Up Security (Optional)**
- Go to **Settings** tab
- Enable **App Lock**
- Set a 4-digit PIN
- Your app will now auto-lock after 1 minute of inactivity

### 3️⃣ **Add Your First Task**
- Tap the **Tasks** tab
- Click the **+** button
- Fill in the details (title, priority, due date)
- Save!

### 4️⃣ **Create Habits**
- Go to **Habits** tab
- Click **+** to add a new habit
- Track daily and build streaks! 🔥

### 5️⃣ **Set Goals**
- Navigate to **Goals** tab
- Create short-term or long-term goals
- Add milestones
- Track your progress visually

### 6️⃣ **Take Notes**
- Go to **Notes** tab
- Capture thoughts, ideas, or journal entries
- Log your mood 😊

### 7️⃣ **Backup Your Data**
- Go to **Settings** > **Backup & Restore**
- Click **Export Data** to download a backup
- Keep it safe!
- Click **Import Data** to restore from backup

---

## 🌐 Multi-Device Usage

### **Scenario 1: Work + Home**
1. Start the app on your main computer
2. Note the Network URL (e.g., `http://192.168.1.35:5175/`)
3. Open that URL on your phone
4. Both devices show the same data in real-time!

### **Scenario 2: Family Sharing**
- Everyone on your home network can access the same app
- Perfect for shared household tasks and goals
- Each person can use the same URL

### **Important Note:**
- Devices must be on the **same WiFi network**
- The computer running the app must stay on
- Database is stored on the computer running the server

---

## 🎨 Keyboard Shortcuts

### **PIN Entry:**
- Type numbers `0-9` to enter PIN
- Press `Backspace` to delete last digit
- Auto-unlocks when 4 digits are entered correctly

---

## 📊 Features Breakdown

| Feature | Description | Benefit |
|---------|-------------|---------|
| 🔄 Real-time Sync | SQLite backend + API | Access from any device |
| 🔒 Auto-lock | 1-minute idle timer | Privacy protection |
| 📈 Statistics | Live analytics dashboard | Track your progress |
| 💾 Export/Import | JSON backup system | Never lose data |
| 🌙 Dark Mode | Beautiful dark theme | Reduce eye strain |
| 📱 Responsive | Works on all screen sizes | Use anywhere |
| 🔔 Notifications | Browser notifications | Stay on track |
| 🎯 Goals + Tasks | Complete productivity suite | All-in-one solution |

---

## 🛠️ Technical Stack

- **Frontend:** React 19 + Vite + TailwindCSS 4
- **Backend:** Express.js + SQLite3
- **UI Icons:** Lucide React
- **Date Handling:** date-fns
- **Network:** CORS-enabled API

---

## 🐛 Troubleshooting

### **Backend won't start?**
```bash
# Check if port 3001 is in use
# Windows:
netstat -ano | findstr :3001
# Mac/Linux:
lsof -i :3001
```

### **Frontend won't start?**
- It will automatically try ports 5173, 5174, 5175, etc.
- Check the terminal for the actual port

### **Can't access from phone?**
1. Make sure your phone is on the **same WiFi** as your computer
2. Check your computer's firewall settings
3. Try the alternative Network IP if multiple are shown

### **Data not syncing?**
- Make sure the backend server (Node server.js) is running
- Check browser console for errors (F12)

---

## 📝 Tips for Maximum Productivity

1. **🌅 Morning Routine:**
   - Check "Today's Tasks" on the Home screen
   - Complete your daily habits first
   - Review your goals for motivation

2. **📊 Weekly Review:**
   - Check your statistics every Sunday
   - Export data as a backup
   - Set new goals for the week

3. **🎯 Goal Setting:**
   - Break big goals into small milestones
   - Link related tasks to goals
   - Update progress regularly

4. **🔥 Habit Building:**
   - Start with 1-2 habits
   - Build streaks for motivation
   - Set reminder times

5. **💾 Data Safety:**
   - Export backup monthly
   - Keep backups in multiple places (cloud, USB)
   - Test import occasionally

---

## 🌟 What Makes FocusFlow Special?

### **Network-First Design**
Unlike other productivity apps that require cloud accounts and subscriptions, FocusFlow runs on YOUR network. Your data stays on YOUR computer. Access it from any device in your home or office.

### **Privacy First**
- No account required
- No cloud storage
- No data collection
- Your data never leaves your network

### **Beautiful & Fast**
- Instant loading
- Smooth animations
- Modern design language
- Delightful to use

### **Complete Solution**
- Tasks ✅
- Goals 🎯
- Habits 🔥
- Notes 📔
- Calendar 📅
- All in one place!

---

## 📱 Compatible Devices

### **Desktop/Laptop:**
- ✅ Windows 10/11
- ✅ macOS
- ✅ Linux
- ✅ All modern browsers (Chrome, Firefox, Safari, Edge)

### **Mobile/Tablet:**
- ✅ iPhone/iPad (Safari)
- ✅ Android phones/tablets (Chrome)
- ✅ Any device with a modern browser

---

## 🎉 Enjoy Your Productivity Journey!

FocusFlow is designed to make productivity **enjoyable**, not overwhelming. Start small, build habits, and watch yourself grow!

**Remember:**
- Progress > Perfection
- Consistency > Intensity
- Action > Planning

**Happy Focusing! 🚀✨**

---

## 📞 Support

Having issues? Check the troubleshooting section above or:
- Restart both backend and frontend servers
- Clear browser cache
- Try a different browser

---

## 📜 License

Personal use - Feel free to customize and make it your own!

---

**Made with ❤️ for productivity enthusiasts**
