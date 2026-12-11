# CampusY - Full-Stack Digital Campus Activities Platform

A full-stack MVC hackathon project designed for managing campus clubs, events, student registrations, and secure QR-based attendance with role-based access.

## Features Built
- **Role-Based Auth**: Admin vs Student Dashboards.
- **Smart Features**: Activity-based event recommendations based on user participation, Growth Score (XP), and Club Leaderboards.
- **Admin Specifics**: Create clubs, create events, generate QR codes for attendance, detailed analytics.
- **Student Specifics**: Filter events, register for events, scan QR using camera to track attendance, download auto-generated PDF certificates.
- **Built-In Fallback**: If Firebase is not configured, the app seamlessly falls back to an offline-first `LocalStorage MVP Mode` where data persists smoothly so your demo works out of the box.

## 🛠️ Tech Stack Used
### Frontend Architecture
- **HTML5**: Semantic web structure.
- **CSS3 (Vanilla)**: Custom "Maroon" UI theme, CSS Variables, Flexbox, Grid, and Glassmorphism styling. No external CSS frameworks to ensure optimal load times.
- **Vanilla JavaScript (ES6+)**: Pure JS DOM manipulation, async/await operations, and client-side logic.
- **Google Fonts**: Inter typography stack.
- **Font Awesome 6**: UI Iconography.

### Web APIs & Integrations (CDN)
- **Chart.js**: Administrative dashboard analytics visualization.
- **QRCode.js**: Dynamic generation of event attendance QR codes.
- **HTML5-QRCode**: Web camera integration for mobile & laptop QR verification scanning.
- **jsPDF**: Programmatic client-side rendering of downloadable PDF Certificates.
- **EmailJS**: Direct frontend-to-inbox webhook system for login and signup email notifications.

### Backend Infrastructure
- **Firebase Authentication**: Handling secure, role-based User Registration and Login.
- **Firebase Firestore (NoSQL)**: Real-time cloud database managing 5 core collections (`users`, `clubs`, `events`, `registrations`, `attendance`).
- **Node.js (Native HTTP)**: Lightweight `server.js` zero-dependency local development server.

---

## 🚀 How to Run the App Instantly (MVP Mode)

You can run this app **without any backend setup** using the built-in Offline Fallback feature.

1. Navigate to the folder containing these files.
2. If you use VS Code, install the extension **"Live Server"**, right-click `index.html`, and select **Open with Live Server**.
3. *Alternatively*, simply double-click `index.html` to open it in Chrome/Edge.
4. From the Signup screen, create a pair of test accounts:
   - One as "**Administrator**" (e.g., admin@campus.y)
   - One as "**Student**" (e.g., student@campus.y)
5. Explore the dashboards! All data is saved directly in your browser's local storage.

---

## 🔥 Step-by-Step Firebase Setup

To connect this app to a live Firebase database instead of local storage:

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and name it `CampusY`.
3. Disable Google Analytics (you don't need it for the hackathon).
4. Click **Create project**.

### 2. Enable Authentication
1. In your Firebase dashboard sidebar, click **Build > Authentication**.
2. Click **Get Started**.
3. Under **Sign-in method**, click **Email/Password**.
4. Enable the first toggle (Email/Password) and click **Save**.

### 3. Enable Firestore Database
1. In the sidebar, click **Build > Firestore Database**.
2. Click **Create database**.
3. Choose **Start in test mode** (this allows you to read/write without complex security rules—perfect for a hackathon) and click Next -> Enable.

### 4. Get the Firebase Config
1. Go to **Project Settings** (click the gear icon ⚙️ next to "Project Overview" in the top left).
2. Scroll down to **Your apps** and click the **Web icon (`</>`)**.
3. Name your app `CampusY Web` and click **Register app**.
4. You will see a `firebaseConfig` object that looks like this:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSyDaP...",
     authDomain: "campusy-123.firebaseapp.com",
     projectId: "campusy-123",
     storageBucket: "campusy-123.appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:123456:web:abcd123"
   };
   ```
5. Copy everything inside the `{ ... }`.

### 5. Final Step: Connect the Code
1. Open the `script.js` file you downloaded.
2. At the very top (Line 7), replace the placeholder `firebaseConfig` with the one you just copied.
3. Save the file.
4. Reload your app! The terminal console (F12) should show `🔥 Firebase initialized successfully.`

---

## File Structure Provided
- `index.html` - Login and Signup System
- `dashboard.html` - Dual-role Admin & Student Interface
- `style.css` - Premium Maroon UI Theme & Animations
- `script.js` - Firebase Logic, UI Handlers, QR Scanner, PDF Generation, and Offline Fallback.
- `server.js` - Lightweight Zero-Dependency Node.js Local Server

## Author
- **Chamala Jagadeeswara Reddy** — B.Tech CSE (AI & ML), Kalasalingam University
