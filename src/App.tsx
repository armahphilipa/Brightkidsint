import React, { useState, useEffect } from "react";
import { User, TermGroup, PortalStats, Notice, SubjectResult } from "./types";
import { LoginView } from "./components/LoginView";
import { Navbar } from "./components/Navbar";
import { ExamProgressHeader } from "./components/ExamProgressHeader";
import { SemesterAccordion } from "./components/SemesterAccordion";
import { CourseDetailModal } from "./components/CourseDetailModal";
import { OfficialTranscriptModal } from "./components/OfficialTranscriptModal";
import { GradeSimulatorModal } from "./components/GradeSimulatorModal";
import { RefreshCw, BookOpen, AlertCircle, ShieldCheck } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("iu_portal_token"));
  const [isInitializing, setIsInitializing] = useState(true);

  // Portal State
  const [stats, setStats] = useState<PortalStats | null>(null);
  const [terms, setTerms] = useState<TermGroup[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isLoadingPortal, setIsLoadingPortal] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  // Modals
  const [selectedSubject, setSelectedSubject] = useState<SubjectResult | null>(null);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  // Check auth session on boot
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
          localStorage.removeItem("iu_portal_token");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        setUser(null);
      } finally {
        setIsInitializing(false);
      }
    };

    checkAuth();
  }, [token]);

  // Load portal data whenever user is logged in
  const loadPortalData = async () => {
    if (!user) return;
    setIsLoadingPortal(true);
    setPortalError(null);

    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [overviewRes, termsRes, noticesRes] = await Promise.all([
        fetch("/api/portal/overview", { headers }),
        fetch("/api/portal/terms", { headers }),
        fetch("/api/portal/notices", { headers }),
      ]);

      if (!overviewRes.ok || !termsRes.ok) {
        throw new Error("Failed to load academic records from database");
      }

      const overviewData = await overviewRes.json();
      const termsData = await termsRes.json();
      const noticesData = noticesRes.ok ? await noticesRes.json() : { notices: [] };

      setStats(overviewData.stats);
      setTerms(termsData.terms || []);
      setNotices(noticesData.notices || []);
    } catch (err: any) {
      console.error("Error loading portal data:", err);
      setPortalError(err.message || "Failed to load academic records");
    } finally {
      setIsLoadingPortal(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadPortalData();
    }
  }, [user]);

  const handleLoginSuccess = (newUser: User, newToken: string) => {
    setUser(newUser);
    setToken(newToken);
    localStorage.setItem("iu_portal_token", newToken);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      // Ignore
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem("iu_portal_token");
  };

  const handleSwitchRole = async (targetRole: "student" | "parent") => {
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole }),
      });
      if (res.ok) {
        const data = await res.json();
        handleLoginSuccess(data.user, data.token);
      }
    } catch (err) {
      console.error("Failed to switch role:", err);
    }
  };

  const handleSendInquiry = async (
    subjectId: string,
    recipient: string,
    inquiryType: string,
    message: string
  ) => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch("/api/portal/pta-inquiry", {
      method: "POST",
      headers,
      body: JSON.stringify({ subjectId, recipient, inquiryType, message }),
    });

    if (!res.ok) {
      throw new Error("Failed to submit inquiry to school");
    }

    loadPortalData();
  };

  // Initializing Splash
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#F8FAFD] flex flex-col items-center justify-center space-y-4 px-4">
        <div className="flex items-center space-x-3 text-xl font-bold tracking-tight text-[#0F141C] font-heading">
          <div className="w-10 h-10 rounded-xl bg-[#1E232B] text-[#F5CE38] flex items-center justify-center font-black">
            <BookOpen className="w-5 h-5" />
          </div>
          <span>Ghana Basic & JHS Results Portal</span>
        </div>
        <div className="w-8 h-8 border-3 border-[#1E232B] border-t-[#F5CE38] rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-mono">Synchronizing academic records...</p>
      </div>
    );
  }

  // Not logged in -> Show Ghanaian School Login View
  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFD] text-[#0F141C] font-sans flex flex-col selection:bg-[#F5CE38]/30 selection:text-[#0F141C]">
      {/* Navigation Header */}
      <Navbar
        user={user}
        notices={notices}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenTranscript={() => setTranscriptOpen(true)}
        onOpenSimulator={() => setSimulatorOpen(true)}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
      />

      {/* Main Container (60% Dominant: #F8FAFD) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Loading state */}
        {isLoadingPortal && !stats ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-9 h-9 border-3 border-[#1E232B] border-t-[#F5CE38] rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 font-medium">Loading terminal results & assessment dossier...</p>
          </div>
        ) : portalError ? (
          <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-3 shadow-card">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <p className="text-sm font-semibold text-rose-900">{portalError}</p>
            <button
              onClick={loadPortalData}
              className="px-4 py-2 bg-[#1E232B] text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition inline-flex items-center space-x-1.5 shadow-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : stats ? (
          <>
            {/* Top Terminal Exam Progress & Dashboard Stats Header */}
            <ExamProgressHeader
              user={user}
              stats={stats}
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
            />

            {/* Term Accordion & Results Grid */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F141C] flex items-center space-x-2 font-heading">
                  <BookOpen className="w-4 h-4 text-slate-500" />
                  <span>Terminal Assessments & SBA Records (Terms 1 - 3)</span>
                </h3>

                <button
                  onClick={loadPortalData}
                  className="text-xs text-slate-500 hover:text-[#0F141C] flex items-center space-x-1.5 transition font-semibold"
                  title="Synchronize records"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingPortal ? "animate-spin" : ""}`} />
                  <span className="hidden sm:inline">Sync Records</span>
                </button>
              </div>

              <SemesterAccordion
                terms={terms}
                onSelectSubject={(subject) => setSelectedSubject(subject)}
                filterStatus={selectedFilter}
                searchTerm={searchTerm}
              />
            </section>
          </>
        ) : null}
      </main>

      {/* Footer (30% Structural: #1E232B) */}
      <footer className="w-full border-t border-slate-800 bg-[#1E232B] text-slate-300 py-6 px-4 text-center text-xs space-y-1.5 mt-auto">
        <p className="font-semibold text-white">© 2026 Achimota Model Basic & Junior High School · Ghana Education Service (GES)</p>
        <p className="text-[11px] text-slate-400">
          Standard-Based Continuous Assessment (SBA) · National Council for Curriculum and Assessment (NaCCA)
        </p>
      </footer>

      {/* Modals */}
      {selectedSubject && (
        <CourseDetailModal
          subject={selectedSubject}
          onClose={() => setSelectedSubject(null)}
          onSendInquiry={handleSendInquiry}
        />
      )}

      {transcriptOpen && (
        <OfficialTranscriptModal
          onClose={() => setTranscriptOpen(false)}
        />
      )}

      {simulatorOpen && stats && (
        <GradeSimulatorModal
          terms={terms}
          currentAggregate={stats.best6Aggregate}
          onClose={() => setSimulatorOpen(false)}
        />
      )}
    </div>
  );
}
