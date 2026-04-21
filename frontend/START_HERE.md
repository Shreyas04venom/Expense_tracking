# 🎯 START HERE — 3 Steps to Get Running

## ⚠️ CRITICAL: You MUST do Step 2 or the app won't work!

---

## Step 1: Install Dependencies ✅

```bash
npm install
```

**Status:** ✅ Already done (you have node_modules)

---

## Step 2: Create Database Tables 🔴 REQUIRED

### Why?
The app stores data in Supabase (PostgreSQL). Right now, the tables don't exist, so you're getting 404 errors.

### How to Fix:

1. **Open this link:** [Supabase SQL Editor](https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/sql/new)

2. **Open the file:** `supabase/schema.sql` in your code editor

3. **Copy everything** from that file (Ctrl+A, Ctrl+C)

4. **Paste into Supabase SQL Editor** (Ctrl+V)

5. **Click the green "Run" button** (or press Ctrl+Enter)

6. **You should see:** "Success. No rows returned"

### Verify it worked:

Go to [Table Editor](https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/editor) and check you see:
- ✅ `expense_groups` table
- ✅ `expenses` table

---

## Step 3: Run the App 🚀

```bash
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

---

## What You'll See

### If Step 2 is NOT done:
- ❌ Yellow warning screen: "Database Setup Required"
- ❌ 404 errors in browser console

### If Step 2 IS done:
- ✅ Beautiful landing page
- ✅ Sign up with Clerk
- ✅ Dashboard with charts
- ✅ Add expenses, create groups

---

## Quick Test

After running the app:

1. Click **Get Started**
2. Sign up with email + password
3. You'll see the Dashboard
4. Click **Add Expense**
5. Fill in amount, category, date
6. Click **Save Expense**
7. Go back to Dashboard — you'll see your expense!

---

## Need Help?

- **Detailed setup:** See `SETUP.md`
- **Deployment:** See `DEPLOYMENT.md`
- **Features:** See `README.md`

---

## Common Issues

### "Database tables not found"
→ You skipped Step 2. Go back and run the SQL schema.

### "Failed to load resource: 404"
→ Same as above — tables don't exist yet.

### Clerk warnings in console
→ Normal in development. Ignore them.

---

## That's It!

Once you complete Step 2, everything will work perfectly. The app is fully built and ready to use.

**Enjoy tracking your expenses! 💰**
