import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import { Toaster } from "react-hot-toast";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import AddExpense from "./pages/AddExpense";
import EditExpense from "./pages/EditExpense";
import Groups from "./pages/Groups";
import GroupDetail from "./pages/GroupDetail";
import Budgets from "./pages/Budgets";
import Recurring from "./pages/Recurring";
import Goals from "./pages/Goals";
import LandingPage from "./pages/LandingPage";

function Protected({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut><RedirectToSignIn /></SignedOut>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: "12px", fontSize: "14px", fontWeight: 500 },
            success: { iconTheme: { primary: "#7c3aed", secondary: "#fff" } },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Protected><Layout><Dashboard /></Layout></Protected>} />
          <Route path="/add" element={<Protected><Layout><AddExpense /></Layout></Protected>} />
          <Route path="/edit/:id" element={<Protected><Layout><EditExpense /></Layout></Protected>} />
          <Route path="/groups" element={<Protected><Layout><Groups /></Layout></Protected>} />
          <Route path="/groups/:id" element={<Protected><Layout><GroupDetail /></Layout></Protected>} />
          <Route path="/budgets" element={<Protected><Layout><Budgets /></Layout></Protected>} />
          <Route path="/recurring" element={<Protected><Layout><Recurring /></Layout></Protected>} />
          <Route path="/goals" element={<Protected><Layout><Goals /></Layout></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
