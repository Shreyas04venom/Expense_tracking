# 🚀 Complete Setup Guide — ExpenseTracker Pro

## ⚡ Quick Start (3 Steps)

### Step 1: Update Database Schema

1. Open [Supabase SQL Editor](https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/sql/new)
2. Copy **ALL** contents from `supabase/schema-full.sql`
3. Paste and click **Run**
4. Wait for "Success. No rows returned"

### Step 2: Verify Tables Created

Go to [Table Editor](https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/editor)

You should see these tables:
- ✅ `user_settings`
- ✅ `expense_groups`
- ✅ `expenses`
- ✅ `recurring_expenses`
- ✅ `budgets`
- ✅ `goals`
- ✅ `goal_contributions`

### Step 3: Run the App

```bash
npm run dev
```

Open: http://localhost:5173

---

## 🎯 New Features Overview

### 1. 📸 Receipt Scanning (OCR)
- Upload receipt photo
- AI extracts amount, merchant, date, category
- Auto-fills expense form
- Powered by OpenAI GPT-4 Vision

**How to use:**
1. Go to Add Expense page
2. Click "Scan Receipt" button
3. Upload photo
4. Wait 2-3 seconds
5. Form auto-fills!

### 2. 🎨 Dark Mode
- Toggle in sidebar
- Persists across sessions
- Smooth transitions
- All pages support dark mode

**How to use:**
- Click Moon/Sun icon in sidebar

### 3. 💰 Budgets
- Set monthly/yearly budgets
- Category-specific or overall
- Progress bars
- Alerts at 80% (customizable)

**How to use:**
1. Go to Budgets page
2. Click "Create Budget"
3. Set amount, period, category
4. Track progress on dashboard

### 4. 🔄 Recurring Expenses
- Track subscriptions & bills
- Auto-create expenses
- Reminders before due date
- Frequencies: daily, weekly, monthly, yearly

**How to use:**
1. Go to Recurring page
2. Click "Add Recurring"
3. Set frequency & amount
4. Enable auto-create

### 5. 🎯 Savings Goals
- Set target amount
- Track contributions
- Progress visualization
- Deadline tracking

**How to use:**
1. Go to Goals page
2. Click "Create Goal"
3. Add contributions
4. Watch progress grow!

### 6. 📊 Export & Reports
- CSV export (all expenses)
- PDF report (formatted)
- Import from CSV
- One-click download

**How to use:**
- Dashboard → Export button
- Choose CSV or PDF

---

## 🔧 Configuration

### Environment Variables

Already set in `.env`:
```env
VITE_CLERK_PUBLISHABLE_KEY=...
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_OPENAI_API_KEY=...
```

### OpenAI API Key
- Used for receipt OCR
- Calls GPT-4 Vision API
- ~$0.01 per receipt scan
- **Note:** Currently runs in browser (demo only)
- **Production:** Move to backend API

---

## 📱 Navigation

### Sidebar Menu
- **Dashboard** — Overview, charts, stats
- **My Groups** — Organize expenses into folders
- **Budgets** — Set & track spending limits
- **Recurring** — Manage subscriptions
- **Goals** — Track savings targets
- **Add Expense** — Quick add (with receipt scan!)
- **Theme Toggle** — Switch light/dark mode

---

## 🎨 Dark Mode

### How It Works
- Uses Tailwind's dark mode
- Stores preference in localStorage
- Applies `.dark` class to `<html>`
- All components styled for both themes

### Customization
Edit `src/index.css` to change dark mode colors.

---

## 📊 Database Schema

### New Tables

**user_settings**
- Theme preference
- Currency
- Notification settings

**recurring_expenses**
- Subscription tracking
- Auto-create logic
- Reminder settings

**budgets**
- Amount & period
- Category filter
- Alert threshold

**goals**
- Target amount
- Current progress
- Deadline

**goal_contributions**
- Deposit history
- Auto-updates goal progress

### Updated Tables

**expenses** (new fields):
- `merchant` — Store name
- `receipt_url` — Image URL
- `is_recurring` — Flag
- `recurring_expense_id` — Link
- `tags` — Array of tags

---

## 🚀 Usage Examples

### Scan a Receipt
```tsx
// In AddExpense page
const [showScanner, setShowScanner] = useState(false);

<Button onClick={() => setShowScanner(true)}>
  <Camera /> Scan Receipt
</Button>

{showScanner && (
  <ReceiptScanner
    onExtracted={(data) => {
      setForm({
        amount: data.amount,
        merchant: data.merchant,
        date: data.date,
        category: data.category,
        description: data.description,
      });
      setShowScanner(false);
    }}
    onClose={() => setShowScanner(false)}
  />
)}
```

### Export to CSV
```tsx
import { exportToCSV } from "./services/export";

<Button onClick={() => exportToCSV(expenses)}>
  Download CSV
</Button>
```

### Create Budget
```tsx
import { createBudget } from "./services/budgets";

await createBudget({
  user_id: user.id,
  name: "Monthly Food Budget",
  amount: 500,
  period: "monthly",
  category: "Food & Dining",
  start_date: "2024-01-01",
  end_date: null,
  alert_threshold: 0.80,
  is_active: true,
});
```

---

## 🐛 Troubleshooting

### Receipt Scan Not Working
- Check OpenAI API key in `.env`
- Ensure image is clear & well-lit
- Try JPG instead of HEIC
- Check browser console for errors

### Dark Mode Not Persisting
- Check localStorage in DevTools
- Clear cache and reload
- Ensure ThemeProvider wraps app

### Budget Alerts Not Showing
- Check `budget_alerts_enabled` in user_settings
- Verify budget is active
- Check threshold setting

### Export Not Working
- Check browser allows downloads
- Try different browser
- Check console for errors

---

## 📈 Performance

### Optimizations
- Lazy load pages
- Image compression for receipts
- Debounced search/filters
- Cached API responses
- Indexed database queries

### Bundle Size
- Main: ~1.2MB (includes OpenAI SDK)
- Gzipped: ~350KB
- First load: < 3s on 3G

---

## 🔒 Security

### Best Practices
- ✅ Row Level Security enabled
- ✅ User data isolated
- ✅ API keys in environment variables
- ✅ HTTPS enforced
- ✅ Clerk authentication

### Production Checklist
- [ ] Move OpenAI calls to backend
- [ ] Add rate limiting
- [ ] Enable Supabase Storage for receipts
- [ ] Add request validation
- [ ] Enable CORS properly
- [ ] Add error monitoring (Sentry)

---

## 🎯 Next Steps

### Immediate
1. Run `supabase/schema-full.sql`
2. Test receipt scanning
3. Try dark mode
4. Create a budget
5. Set up a goal

### Future Enhancements
- Email reports
- Bank integration
- Split expenses
- Tax categories
- Custom categories
- Mobile app (React Native)

---

## 📚 Documentation

- **NEW_FEATURES.md** — Feature details
- **SETUP.md** — Basic setup
- **DEPLOYMENT.md** — Deploy guide
- **FEATURES.md** — All features
- **README.md** — Project overview

---

## 💡 Tips & Tricks

### Receipt Scanning
- Take photo in good lighting
- Ensure text is readable
- Crop to just the receipt
- Works best with printed receipts

### Budgets
- Start with overall budget
- Add category budgets later
- Set realistic thresholds
- Review monthly

### Goals
- Break large goals into milestones
- Add contributions regularly
- Set realistic deadlines
- Celebrate completions!

### Dark Mode
- Reduces eye strain at night
- Saves battery on OLED screens
- Looks professional
- Try both themes!

---

**You're all set! Enjoy your premium expense tracker! 🎉**
