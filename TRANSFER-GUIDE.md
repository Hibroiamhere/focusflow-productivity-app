# 📱 How to Transfer FocusFlow to Your Phone

Your app is now **Serverless** and **PWA-Ready**! This means it works entirely inside your browser on any device, using `localStorage` for data (no need for the `server.js` or a database).

Here are two ways to use it on your phone:

---

## ⚡ Option 1: Easiest & Immediate (Local Network)
If your phone and computer are on the same Wi-Fi, you can use it right now.

1. **Start the local server** with host access:
   ```bash
   npm run dev -- --host
   ```
2. **Look at the output** in your terminal. It will show a "Network" URL (e.g., `http://192.168.1.15:5173`).
3. **Open that URL** in your phone's browser (e.g., `http://192.168.1.34:5174`). Check your terminal for the exact address!
4. **Install it:**
   - **Android:** Tap the three dots (menu) and select **"Install App"** or **"Add to Home Screen"**.
   - **iOS:** Tap the **Share** button (box with arrow) and select **"Add to Home Screen"**.

Now you have a FocusFlow icon on your phone that works like a real app!

---

## ☁️ Option 2: Permanent (Hosting for FREE)
To use it anywhere (even away from home Wi-Fi), you can host it for free on **GitHub Pages**, **Vercel**, or **Netlify**.

1. **Build the project:**
   ```bash
   npm run build
   ```
   This creates a `dist` folder.
2. **Upload the contents** of the `dist` folder to your chosen host.
3. **Open your new URL** on your phone and use the same "Add to Home Screen" steps above.

### Why this is better:
- **Zero Server Setup:** No need to run `node server.js` ever again.
- **Offline Support:** Once opened, the Service Worker will allow it to stay working even when you don't have internet.
- **Security:** Your data (tasks, notes, PIN) is stored **locally on your phone**—it never leaves your device!

---

## 🔒 Security Note
Since the app uses `localStorage`, your data is tied to the browser and URL. If you use **Option 1**, the data is saved in your browser for that specific IP address. If you move to **Option 2**, you will need to "Import/Export" your data from the Settings menu once.

Enjoy your FocusFlow app on the go! 🚀
