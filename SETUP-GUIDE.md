# 🎉 FocusFlow Version 2.1 - Complete Setup Guide

## ✨ What's New in 2.1!

### 🗑️ **DELETE EVERYTHING!**
- ✅ Tasks - Click trash icon
- ✅ Goals - Click trash icon
- ✅ Habits - Click trash icon  
- ✅ Notes - Click trash icon
- **All with confirmation (except notes)**

### 🔔 **SMART NOTIFICATIONS!**
- ✅ Task reminders 15 min before due time
- ✅ Habit reminders at exact time
- ✅ Overdue task alerts
- ✅ Streak motivation messages
- **Never miss anything!**

### 🚀 **AUTO-START ON WINDOWS!**
- ✅ Starts when Windows boots
- ✅ Runs silently in background
- ✅ One-click setup
- **Always ready!**

---

## 🚀 3-Step Quick Start

### **Step 1: Start the App**
```
Windows: Double-click run-local.bat
Mac/Linux: bash run-local.sh
```

### **Step 2: Open in Browser**
```
Computer: http://localhost:5175/
Phone/Tablet: http://192.168.1.35:5175/ (use YOUR network IP)
```

### **Step 3: Enable Notifications**
```
Settings → Notifications → Toggle ON → Allow in browser
```

---

## 🔔 How to Use Notifications

### **For Task Reminders:**
1. Create a task
2. Set a **due date**
3. Set a **due time** (e.g., 2:00 PM)
4. Save
5. You'll get notification at **1:45 PM** (15 min before!)

**Example:**
- Task: "Team meeting"
- Due date: Today
- Due time: 14:00
- Reminder: 13:45 ✅

### **For Habit Reminders:**
1. Create/Edit a habit
2. Set **reminder time** (e.g., 07:00)
3. Save
4. You'll get notification at **7:00 AM** every day!

**Example:**
- Habit: "Morning workout"
- Reminder: 07:00
- Notification: Daily at 7 AM ✅

### **Notification Types:**
- 📋 **Task Today** - Morning reminder for tasks without time
- ⏰ **Task Reminder** - 15 minutes before due time
- 🚨 **Overdue Task** - For missed deadlines
- 🔥 **Habit Reminder** - At exact set time with streak info

---

## 🗑️ How to Delete Items

### **Tasks:**
1. Go to Tasks tab
2. Find the task
3. Click **trash icon** (🗑️) on the right
4. Click "OK" to confirm
5. Done!

### **Goals:**
1. Go to Goals tab
2. Find the goal
3. Click **trash icon** (🗑️) top-right
4. Click "OK" to confirm
5. Deleted!

### **Habits:**
1. Go to Habits tab
2. Find the habit
3. Click **trash icon** (🗑️) top-right
4. Click "OK" to confirm
5. Gone!

### **Notes:**
1. Go to Notes tab
2. Find the note
3. Click **trash icon** (🗑️)
4. Instantly deleted (no confirmation)

**⚠️ Warning:** All deletions sync across all devices immediately!

---

## 🚀 Auto-Start Setup (Windows)

### **Setup Once:**
1. Go to your FocusFlow folder
2. **Double-click** `setup-autostart.bat`
3. Press any key when asked
4. Wait for "✅ Auto-start configured successfully!"
5. Press any key to close
6. Done!

### **What Happens Next:**
- FocusFlow starts automatically when Windows boots
- Runs in background (you won't see windows pop up)
- Backend server starts on port 3001
- Frontend server starts on port 5175
- Just open browser and go to `localhost:5175` anytime!

### **To Disable:**
1. Press **Win + R**
2. Type: `shell:startup`
3. Press Enter
4. Delete the "FocusFlow" shortcut
5. Done!

### **To Test:**
1. Restart your computer
2. Wait 30 seconds after Windows loads
3. Open browser
4. Go to `http://localhost:5175/`
5. Should work! ✅

---

## 📱 Use on Phone/Tablet

### **Setup:**
1. Make sure phone is on **same WiFi** as computer
2. On computer, note the Network URL (e.g., `http://192.168.1.35:5175/`)
3. On phone, open that URL in browser
4. **Add to Home Screen:**
   - **iPhone:** Safari → Share button → "Add to Home Screen"
   - **Android:** Chrome → Menu (⋮) → "Add to Home Screen"

### **Get Notifications on Phone:**
1. Open app in browser (Chrome/Safari)
2. Allow notifications when prompted
3. Keep browser tab open in background
4. You'll get notifications!

**Tip:** Bookmark the URL for quick access!

---

## 🎯 Best Practices

### **For Notifications:**
- ✅ Set realistic times (when you can actually act)
- ✅ Limit to 5-7 notifications per day
- ✅ Use for important tasks only
- ✅ Best for habits and recurring routines
- ❌ Don't set too many reminders (notification fatigue)

### **For Auto-Start:**
- ✅ Great if you use app daily
- ✅ Computer must stay on for others to access
- ✅ Uses minimal resources in background
- ❌ Disable if you rarely use app

### **For Deletion:**
- ✅ Delete completed old tasks weekly
- ✅ Archive important notes before deleting
- ✅ Export backup before mass deletion
- ❌ Can't undo deletions!

---

## 🧪 Test Your Setup

### **Test Notifications (5 minutes):**
1. Create a test task
2. Set due time to **5 minutes from now**
3. Save
4. Wait...
5. At current time + 5 min, you should get notification!
6. If it works: ✅ Delete test task

### **Test Auto-Start:**
1. Setup auto-start (run `setup-autostart.bat`)
2. Restart computer
3. Wait 30 seconds
4. Open browser → `localhost:5175`
5. If it loads: ✅ Working!

### **Test Multi-Device:**
1. Start app on computer
2. Note network URL
3. Open same URL on phone
4. Create task on phone
5. Check computer - should appear instantly!
6. If syncing: ✅ Working!

---

## ❓ Common Questions

### **"Notifications not appearing?"**
- Check Settings → Notifications is ON
- Check browser allowed notifications
- Check task has due TIME set (not just date)
- Test with task due in 5 minutes

### **"Auto-start not working?"**
- Run `setup-autostart.bat` again
- Check startup folder (Win+R → shell:startup)
- Verify shortcut exists
- Try restarting computer

### **"Delete button disappeared?"**
- Refresh browser (Ctrl + F5)
- Clear browser cache
- Make sure app is latest version

### **"Can I undo deletion?"**
- No! Deletions are immediate and permanent
- Export backup regularly (Settings → Backup & Restore)
- Import from backup if needed

---

## 🎊 You're All Set!

Your FocusFlow app now has:
- ✅ Delete functionality for everything
- ✅ Smart push notifications
- ✅ Auto-start on Windows boot
- ✅ Multi-device sync
- ✅ Full database backend
- ✅ Dark mode
- ✅ Statistics dashboard
- ✅ Export/Import
- ✅ App lock security

**Just run `run-local.bat` and start being productive!** 🚀

**Or even better:** Run `setup-autostart.bat` once and never manually start the app again! 

---

## 📞 Need Help?

1. Check this guide
2. Check main README.md
3. Check FEATURES.md for complete feature list
4. Restart app if something seems broken
5. Export data before making big changes

---

**Made with ❤️ for productivity enthusiasts**
**Version 2.1.0 - Smart Edition**
