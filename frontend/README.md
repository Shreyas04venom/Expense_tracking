# 💰 ExpenseTracker — Smart Finance Management

A modern, full-featured expense tracking app with groups, charts, and beautiful UI.

![Tech Stack](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3-blue) ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green) ![Clerk](https://img.shields.io/badge/Clerk-Auth-purple)

## ✨ Features

- 🔐 **Clerk Authentication** — Secure sign-up/sign-in with email
- 📊 **Visual Analytics** — Pie charts, bar charts, spending breakdowns
- 📁 **Smart Groups** — Organize expenses into folders (trips, projects, bills)
- ➕ **Bulk Add** — Add multiple expenses at once
- 🎨 **Premium UI** — Gradient cards, smooth animations, fully responsive
- 🔒 **Row-Level Security** — Your data is private and secure
- 📱 **Mobile-First** — Works perfectly on all devices

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Supabase Database

**IMPORTANT:** You must run the SQL schema before the app will work.

1. Open [Supabase SQL Editor](https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/sql/new)
2. Copy the entire contents of `supabase/schema.sql`
3. Paste into the SQL Editor
4. Click **Run** (or press Ctrl+Enter)
5. You should see: "Success. No rows returned"

### 3. Verify Setup

Check that these tables exist in [Table Editor](https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/editor):
- ✅ `expense_groups`
- ✅ `expenses`

### 4. Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 📖 Usage

### First Time Setup

1. Click **Get Started** on the landing page
2. Sign up with Clerk (email + password)
3. You'll be redirected to the Dashboard

### Adding Expenses

**Single Expense:**
1. Click **Add Expense** in sidebar
2. Fill in amount, category, date, description
3. Optionally assign to a group
4. Click **Save Expense**

**Multiple Expenses:**
1. Click **Add Expense**
2. Fill in first expense
3. Click **Add Another Expense**
4. Repeat for each expense
5. Click **Save X Expenses**

### Creating Groups

1. Go to **My Groups** in sidebar
2. Click **New Group**
3. Choose name, icon, color
4. Click **Create Group**

Now you can assign expenses to this group!

### Viewing Analytics

The Dashboard shows:
- Total spent (all time)
- This month's spending
- Average per transaction
- Pie chart by category
- Bar chart for last 6 months
- Recent expenses list with filters

## 🛠️ Tech Stack

- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS 3 + Framer Motion
- **Auth:** Clerk
- **Database:** Supabase (PostgreSQL)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

## 📁 Project Structure

```
├── src/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   ├── Layout.tsx       # App layout with sidebar
│   │   └── ErrorBoundary.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx    # Main dashboard with charts
│   │   ├── AddExpense.tsx   # Add single/multiple expenses
│   │   ├── EditExpense.tsx  # Edit existing expense
│   │   ├── Groups.tsx       # List all groups
│   │   ├── GroupDetail.tsx  # View group expenses
│   │   └── LandingPage.tsx  # Public landing page
│   ├── services/
│   │   └── expenses.ts      # Supabase API calls
│   ├── lib/
│   │   ├── supabase.ts      # Supabase client
│   │   └── utils.ts         # Helper functions
│   └── types/
│       └── index.ts         # TypeScript types
├── supabase/
│   └── schema.sql           # Database schema (RUN THIS FIRST!)
└── SETUP.md                 # Detailed setup guide
```

## 🔧 Environment Variables

Already configured in `.env`:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_SUPABASE_URL=https://dbkqqhsnpguwmmupqvbt.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables from `.env`
4. Deploy

### Deploy to Netlify

1. Push to GitHub
2. Import project in Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables from `.env`

## 🐛 Troubleshooting

### "Database tables not found" error

→ You haven't run the SQL schema yet. See **Quick Start Step 2** above.

### 404 errors in console

→ Same as above — run `supabase/schema.sql` in Supabase SQL Editor.

### Clerk warnings in console

→ Normal in development. These warnings disappear in production.

### Can't add expenses

→ Make sure you're signed in and the database tables exist.

## 📝 License

MIT — feel free to use this project however you want!

## 🙏 Credits

Built with ❤️ using modern web technologies.
