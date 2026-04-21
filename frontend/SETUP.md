# ExpenseTracker Setup Guide

## Step 1: Supabase Database Setup

1. Go to [supabase.com](https://supabase.com) and sign in
2. Open your project: `dbkqqhsnpguwmmupqvbt`
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste the ENTIRE contents of `supabase/schema.sql`
6. Click **Run** (or press Ctrl+Enter)

You should see: "Success. No rows returned"

## Step 2: Verify Tables Created

1. In Supabase, click **Table Editor** in the left sidebar
2. You should see two tables:
   - `expense_groups`
   - `expenses`

If you don't see them, the SQL didn't run. Try again.

## Step 3: Check Row Level Security

1. Click on `expenses` table
2. Click the **RLS** tab
3. You should see 4 policies enabled
4. Do the same for `expense_groups`

## Step 4: Run the App

```bash
npm run dev
```

Open http://localhost:5173

## Troubleshooting

### Still getting 404 errors?

1. Check the Supabase URL in `.env` matches your project
2. Verify the anon key is correct
3. Make sure you ran the FULL schema.sql file
4. Check the browser console for the exact table name in the error

### Tables not showing up?

- Make sure you're in the correct Supabase project
- Try refreshing the Table Editor page
- Check for SQL errors in the SQL Editor output

### Authentication issues?

- Clerk keys are already set in `.env`
- If you see Clerk errors, the keys are working (it's just a dev warning)
