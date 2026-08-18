import React, { useState } from "react";
import { Eye, EyeOff, ShieldCheck, GraduationCap, Users, BookOpen, ArrowRight, Lock, KeyRound, Sparkles, CheckCircle2 } from "lucide-react";
import { User } from "../types";

interface LoginViewProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [identifier, setIdentifier] = useState("student@ges.gov.gh");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Please enter your Student Index No. / Username / Email and Password");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || "Failed to log in. Please verify your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (role: "student" | "parent") => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Demo login failed");
      }
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || "Demo login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="login-screen" className="min-h-screen bg-[#F8FAFD] flex flex-col justify-between text-[#0F141C] selection:bg-[#F5CE38]/40 selection:text-[#0F141C]">
      {/* Top Banner (30% Structural: #1E232B with Gold Accent) */}
      <header className="w-full bg-[#1E232B] text-slate-100 px-4 sm:px-8 py-2.5 flex items-center justify-between text-xs border-b border-slate-800 shadow-xs">
        <div className="flex items-center space-x-2.5 min-w-0">
          {/* Ghana National Colors Badge */}
          <div className="flex h-3.5 w-5 rounded-xs overflow-hidden shadow-xs ring-1 ring-white/20 shrink-0">
            <div className="w-1/3 bg-[#CE1126]"></div>
            <div className="w-1/3 bg-[#F5CE38] flex items-center justify-center text-[7px] text-black font-black">★</div>
            <div className="w-1/3 bg-[#006B3F]"></div>
          </div>
          <span className="font-semibold text-slate-100 tracking-wide truncate text-[11px] sm:text-xs">
            GHANA BASIC & JHS EDUCATION PORTAL
          </span>
          <span className="hidden md:inline text-slate-400">·</span>
          <span className="hidden md:inline text-slate-400 text-[11px]">GES SBA Standard System</span>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <span className="hidden sm:inline text-slate-400 font-mono text-[11px]">Academic Year 2025/2026</span>
          {/* 10% Accent Gold Tag */}
          <span className="text-[#1E232B] font-bold text-[10px] sm:text-[11px] bg-[#F5CE38] px-2.5 py-0.5 rounded-full shadow-xs flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1E232B] animate-pulse"></span>
            <span>Term 3 Active</span>
          </span>
        </div>
      </header>

      {/* Main Login Card (60% Canvas Dominant with 30% Structural Form & 10% Accent) */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-md mx-auto w-full">
        <div className="w-full bg-white border border-slate-200/80 shadow-card rounded-2xl p-6 sm:p-8 backdrop-blur-xs">
          {/* School Crest & Identity */}
          <div className="flex items-center justify-center space-x-3.5 mb-6 text-left">
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#1E232B] to-[#2A303C] text-[#F5CE38] flex flex-col items-center justify-center font-bold shadow-md ring-2 ring-[#F5CE38]/30 shrink-0">
              <BookOpen className="w-6 h-6 text-[#F5CE38]" />
              <span className="text-[8px] tracking-widest font-black uppercase text-white/90 -mt-0.5">GES</span>
            </div>
            <div className="border-l border-slate-200 pl-3.5 leading-tight">
              <div className="text-sm sm:text-base font-bold tracking-tight text-[#0F141C]">
                Achimota Model Basic
              </div>
              <div className="text-xs font-semibold text-slate-600">
                & Junior High School
              </div>
              <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                Ghana Education Service (GES) · Greater Accra
              </div>
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F141C] font-heading mb-1.5">
              Pupil & Parent Portal
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Sign in to view continuous assessments (SBA), terminal exam results, and report cards.
            </p>
          </div>

          {error && (
            <div id="login-error-alert" className="w-full mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start space-x-2.5 animate-in fade-in">
              <span className="w-4 h-4 rounded-full bg-rose-200 text-rose-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">!</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-4 text-left">
            {/* Index Number / Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pupil Index Number or Parent Phone / Email
              </label>
              <div className="relative">
                <input
                  id="input-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. kofi.mensah or student@ges.gov.gh"
                  className="w-full h-11 px-3.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs text-[#0F141C] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-3 focus:ring-[#F5CE38]/30 transition"
                />
              </div>
            </div>

            {/* Password field with Eye toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Access Code / Password
                </label>
                <button
                  id="btn-forgot-password"
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    setForgotPasswordOpen(true);
                  }}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#0F141C] hover:underline focus:outline-none"
                >
                  Forgot Code?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  id="input-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 px-3.5 pr-11 border border-slate-200 bg-slate-50/50 rounded-xl text-xs text-[#0F141C] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-3 focus:ring-[#F5CE38]/30 transition"
                />
                <button
                  id="btn-toggle-password"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-700 p-1.5 transition touch-manipulation"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button (10% High-Impact Accent: #F5CE38 Gold) */}
            <div className="pt-2">
              <button
                id="btn-login-submit"
                type="submit"
                disabled={isLoading}
                className="w-full h-11 bg-gradient-to-r from-[#F5CE38] to-[#EAB308] hover:from-[#f7d34d] hover:to-[#ebbb1f] text-[#0F141C] font-bold text-xs tracking-wider uppercase rounded-xl shadow-sm hover:shadow-md active:scale-[0.99] transition flex items-center justify-center space-x-2 disabled:opacity-60 disabled:cursor-not-allowed touch-manipulation"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-[#0F141C] border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Enter Results Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Demo Fast-Login Selector (30% Structural) */}
          <div className="w-full mt-6 pt-5 border-t border-slate-100">
            <div className="text-center mb-3">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center justify-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Instant 1-Click Demo Accounts</span>
              </span>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
              <button
                id="btn-quick-student"
                type="button"
                onClick={() => handleDemoLogin("student")}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-amber-50/50 hover:border-[#F5CE38] text-left transition group touch-manipulation"
              >
                <div className="flex items-center space-x-1.5 text-slate-900 font-bold text-xs mb-1">
                  <div className="w-5 h-5 rounded-md bg-[#1E232B] text-[#F5CE38] flex items-center justify-center">
                    <GraduationCap className="w-3 h-3" />
                  </div>
                  <span>Pupil Mode</span>
                </div>
                <div className="text-[11px] text-slate-900 font-semibold truncate">Kofi Mensah Boateng</div>
                <div className="text-[10px] text-slate-500 font-mono">JHS 2 (Basic 8 Gold)</div>
              </button>

              <button
                id="btn-quick-parent"
                type="button"
                onClick={() => handleDemoLogin("parent")}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-amber-50/50 hover:border-[#F5CE38] text-left transition group touch-manipulation"
              >
                <div className="flex items-center space-x-1.5 text-slate-900 font-bold text-xs mb-1">
                  <div className="w-5 h-5 rounded-md bg-[#1E232B] text-[#F5CE38] flex items-center justify-center">
                    <Users className="w-3 h-3" />
                  </div>
                  <span>Parent Portal</span>
                </div>
                <div className="text-[11px] text-slate-900 font-semibold truncate">Mr. Kwabena Boateng</div>
                <div className="text-[10px] text-slate-500">Guardian Account</div>
              </button>
            </div>
          </div>
        </div>

        {/* Security / GES Compliance Footnote */}
        <div className="mt-6 text-center text-xs text-slate-500 flex items-center justify-center space-x-1.5 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>GES-Standard Verified Academic Grading System</span>
        </div>
      </main>

      {/* Footer (30% Structural: #1E232B) */}
      <footer className="w-full bg-[#1E232B] text-slate-400 border-t border-slate-800 px-4 py-3 text-center text-xs">
        © 2026 Ghana Basic & Junior High School Examination Gateway · Ministry of Education (MoE)
      </footer>

      {/* Forgot Password Modal */}
      {forgotPasswordOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-left border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-3">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#0F141C] mb-1 font-heading">Reset Portal Access Code</h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Enter your registered parent phone number or student index number. An SMS reset PIN will be sent.
            </p>

            {resetSent ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Reset PIN Sent via SMS!</p>
                  <p className="mt-0.5 text-emerald-700">Check your phone for the 6-digit access code.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="e.g. 0244567890 or kofi.mensah"
                  className="w-full h-11 px-3.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-[#0F141C] focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-3 focus:ring-[#F5CE38]/30"
                />
                <button
                  type="button"
                  onClick={() => setResetSent(true)}
                  className="w-full h-11 bg-[#F5CE38] hover:bg-[#EAB308] text-[#0F141C] font-bold text-xs uppercase tracking-wider rounded-xl transition"
                >
                  Send Reset PIN
                </button>
              </div>
            )}

            <div className="mt-4 text-right">
              <button
                type="button"
                onClick={() => setForgotPasswordOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
