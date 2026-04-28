# ⚡ SmartLeads — React Version
**BCA Major Project | Rahul | Roll No: 233032220051 | GJU Hisar**

## 🚀 Setup in 5 Minutes

### Step 1 — Install Dependencies
```bash
npm install
```

### Step 2 — Add Your API Keys
Open `.env` file and fill in your values:
```
VITE_FIREBASE_API_KEY=         ← Firebase Console → Project Settings
VITE_FIREBASE_AUTH_DOMAIN=     ← Firebase Console → Project Settings
VITE_FIREBASE_PROJECT_ID=      ← Firebase Console → Project Settings
VITE_FIREBASE_STORAGE_BUCKET=  ← Firebase Console → Project Settings
VITE_FIREBASE_MESSAGING_SENDER_ID= ← Firebase Console
VITE_FIREBASE_APP_ID=          ← Firebase Console
VITE_MAKE_WEBHOOK_URL=         ← Make.com → Webhook URL
VITE_MAKE_FOLLOWUP_WEBHOOK=    ← Make.com → Follow-up Webhook URL
VITE_CLAUDE_API_KEY=           ← console.anthropic.com → API Keys
```

### Step 3 — Run Project
```bash
npm run dev
```
Open: http://localhost:5173

### Step 4 — Build for Production
```bash
npm run build
```

## 📁 Project Structure
```
src/
├── components/
│   ├── LeadForm.jsx   ← Lead capture form
│   ├── Navbar.jsx     ← Navigation bar
│   └── Toast.jsx      ← Notifications
├── hooks/
│   ├── useAuth.js     ← Firebase auth state
│   └── useLeads.js    ← Firestore real-time data
├── pages/
│   ├── Home.jsx       ← Landing page
│   ├── Login.jsx      ← Admin login
│   └── Dashboard.jsx  ← Full admin dashboard
├── utils/
│   └── firebase.js    ← Firebase initialization
├── App.jsx            ← Routes
├── main.jsx           ← Entry point
└── index.css          ← Global styles
```

## 🔐 Admin Login
Set up in Firebase Console → Authentication → Users → Add User

## 📊 Features
- ✅ Lead capture form with validation
- ✅ Firebase Firestore real-time database
- ✅ Secure Firebase Authentication
- ✅ Make.com automation (Google Sheets + Gmail)
- ✅ Real-time dashboard with search & filter
- ✅ Chart.js analytics (bar + doughnut)
- ✅ Status tracking (New/Contacted/Converted)
- ✅ AI email generation (Claude API)
- ✅ CSV export
- ✅ .env for secure API key management
- ✅ React Router for navigation
- ✅ Protected routes (auth guard)
