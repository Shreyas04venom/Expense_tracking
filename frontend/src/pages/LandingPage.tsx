import { SignInButton, SignUpButton, SignedIn, SignedOut } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { TrendingUp, PieChart, Shield, Zap, FolderOpen, BarChart2, ArrowRight, Check } from "lucide-react";

const features = [
  { icon: TrendingUp, title: "Real-time Tracking", desc: "Log expenses instantly and see your balance update in real time.", color: "from-violet-500 to-indigo-500" },
  { icon: PieChart, title: "Visual Analytics", desc: "Beautiful charts break down spending by category and month.", color: "from-pink-500 to-rose-500" },
  { icon: FolderOpen, title: "Smart Groups", desc: "Organize expenses into groups — trips, projects, monthly bills.", color: "from-amber-500 to-orange-500" },
  { icon: Shield, title: "Secure & Private", desc: "Row-level security ensures only you can see your data.", color: "from-emerald-500 to-teal-500" },
  { icon: Zap, title: "Bulk Add", desc: "Add multiple expenses at once — perfect for end-of-day logging.", color: "from-blue-500 to-cyan-500" },
  { icon: BarChart2, title: "Monthly Reports", desc: "Track trends across 6 months with an interactive bar chart.", color: "from-purple-500 to-violet-500" },
];

const perks = ["Free to use", "No credit card required", "Works on all devices", "Data never sold"];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa] overflow-x-hidden">
      {/* Gradient blob bg */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-violet-200/40 to-indigo-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-pink-200/30 to-violet-200/20 blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-200">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">ExpenseTracker</span>
        </div>
        <div className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-violet-600 transition-colors">
                Sign In
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl shadow-md shadow-violet-200 hover:shadow-violet-300 transition-all">
                Get Started Free
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-5 py-2 text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl shadow-md shadow-violet-200 hover:shadow-violet-300 transition-all flex items-center gap-2"
            >
              Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </SignedIn>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 pt-16 pb-24 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-violet-100 text-violet-700 text-xs font-bold rounded-full mb-6 uppercase tracking-wider">
            <Zap className="w-3 h-3" /> Smart Expense Management
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-[1.1] mb-6 tracking-tight">
            Track every{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              dollar
            </span>
            <br />you spend
          </h1>
          <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Organize expenses into groups, visualize spending patterns, and make smarter financial decisions — all in one beautiful app.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
            <SignedOut>
              <SignUpButton mode="modal">
                <button className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-violet-200 hover:shadow-violet-300 transition-all text-base flex items-center justify-center gap-2">
                  Start for Free <ArrowRight className="w-5 h-5" />
                </button>
              </SignUpButton>
              <SignInButton mode="modal">
                <button className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-2xl shadow-md border border-gray-200 hover:bg-gray-50 transition-all text-base">
                  Sign In
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <button
                onClick={() => navigate("/dashboard")}
                className="px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-violet-200 hover:shadow-violet-300 transition-all text-base flex items-center justify-center gap-2"
              >
                Open Dashboard <ArrowRight className="w-5 h-5" />
              </button>
            </SignedIn>
          </div>

          {/* Perks */}
          <div className="flex flex-wrap justify-center gap-4">
            {perks.map((p) => (
              <span key={p} className="flex items-center gap-1.5 text-sm text-gray-500">
                <Check className="w-3.5 h-3.5 text-emerald-500" /> {p}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Mock UI preview */}
      <section className="relative z-10 px-6 pb-20 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden"
        >
          {/* Fake browser bar */}
          <div className="flex items-center gap-2 px-5 py-3 bg-gray-50 border-b border-gray-100">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <div className="flex-1 mx-4 h-6 bg-gray-200 rounded-lg" />
          </div>
          {/* Fake dashboard */}
          <div className="p-6 grid grid-cols-3 gap-4">
            {[
              { label: "Total Spent", value: "₹2,840", color: "from-violet-500 to-indigo-600" },
              { label: "This Month", value: "₹640", color: "from-pink-500 to-rose-500" },
              { label: "Avg Transaction", value: "₹42", color: "from-emerald-500 to-teal-500" },
            ].map((s) => (
              <div key={s.label} className={"rounded-2xl p-4 bg-gradient-to-br " + s.color + " text-white"}>
                <p className="text-white/70 text-xs mb-1">{s.label}</p>
                <p className="text-2xl font-bold">{s.value}</p>
              </div>
            ))}
            <div className="col-span-3 h-32 bg-gray-50 rounded-2xl flex items-center justify-center">
              <div className="flex items-end gap-2 h-20">
                {[40, 65, 45, 80, 55, 90].map((h, i) => (
                  <div
                    key={i}
                    className="w-8 rounded-t-lg"
                    style={{
                      height: h + "%",
                      background: i === 5 ? "linear-gradient(to top, #7c3aed, #4f46e5)" : "#e9d5ff",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 pb-24 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Everything you need</h2>
          <p className="text-gray-500">Powerful features to take control of your finances</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-violet-100 transition-all"
            >
              <div className={"w-11 h-11 rounded-xl bg-gradient-to-br " + color + " flex items-center justify-center mb-4 shadow-sm"}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 pb-24 max-w-3xl mx-auto text-center">
        <div className="bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl p-10 shadow-2xl shadow-violet-200">
          <h2 className="text-3xl font-bold text-white mb-3">Ready to take control?</h2>
          <p className="text-white/70 mb-8">Join thousands of people tracking their finances smarter.</p>
          <SignedOut>
            <SignUpButton mode="modal">
              <button className="px-8 py-4 bg-white text-violet-700 font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all text-base">
                Get Started — It's Free
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-8 py-4 bg-white text-violet-700 font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all text-base"
            >
              Go to Dashboard →
            </button>
          </SignedIn>
        </div>
      </section>

      <footer className="relative z-10 text-center py-8 text-sm text-gray-400 border-t border-gray-100">
        © {new Date().getFullYear()} ExpenseTracker · FRCRCE
      </footer>
    </div>
  );
}
