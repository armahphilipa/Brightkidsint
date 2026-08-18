import React, { useState } from "react";
import { User, Notice } from "../types";
import {
  GraduationCap,
  Users,
  Bell,
  LogOut,
  FileText,
  Calculator,
  Search,
  BookOpen,
  X,
  ChevronDown,
  Calendar,
  Sparkles
} from "lucide-react";

interface NavbarProps {
  user: User;
  notices: Notice[];
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onOpenTranscript: () => void;
  onOpenSimulator: () => void;
  onLogout: () => void;
  onSwitchRole: (targetRole: "student" | "parent") => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  notices,
  searchTerm,
  onSearchChange,
  onOpenTranscript,
  onOpenSimulator,
  onLogout,
  onSwitchRole,
}) => {
  const [showNotices, setShowNotices] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [unreadCount, setUnreadCount] = useState(notices.length);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-subtle">
      {/* Top GES Ministry Banner (30% Structural: #1E232B with #F5CE38 Gold) */}
      <div className="bg-[#1E232B] text-slate-200 text-[11px] px-4 sm:px-8 py-1.5 flex items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5 min-w-0">
          {/* Ghana Flag */}
          <div className="flex h-3.5 w-5 rounded-xs overflow-hidden shadow-xs ring-1 ring-white/20 shrink-0">
            <div className="w-1/3 bg-[#CE1126]"></div>
            <div className="w-1/3 bg-[#F5CE38] flex items-center justify-center text-[7px] text-black font-black">★</div>
            <div className="w-1/3 bg-[#006B3F]"></div>
          </div>
          <span className="font-semibold text-slate-100 tracking-wide truncate text-[10px] sm:text-xs">
            GHANA EDUCATION SERVICE (GES)
          </span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-300 text-[11px]">
            National Basic & Junior High School Results Gateway
          </span>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <div className="hidden lg:flex items-center space-x-1.5 text-slate-300 text-[11px]">
            <Calendar className="w-3.5 h-3.5 text-[#F5CE38]" />
            <span>2025/2026 Academic Session</span>
          </div>

          {/* Quick Role switcher Pill */}
          <div className="flex items-center space-x-1.5 pl-2 border-l border-slate-700">
            {user.role === "student" ? (
              <button
                onClick={() => onSwitchRole("parent")}
                className="inline-flex items-center space-x-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white px-2.5 py-0.5 rounded-full text-[10px] font-medium transition touch-manipulation border border-slate-700"
                title="Switch to Parent / Guardian View"
              >
                <GraduationCap className="w-3 h-3 text-[#F5CE38] shrink-0" />
                <span className="hidden xs:inline">Pupil Mode</span>
                <span className="text-[#F5CE38] font-semibold text-[9px] underline">Switch to Parent</span>
              </button>
            ) : (
              <button
                onClick={() => onSwitchRole("student")}
                className="inline-flex items-center space-x-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white px-2.5 py-0.5 rounded-full text-[10px] font-medium transition touch-manipulation border border-slate-700"
                title="Switch to Pupil View"
              >
                <Users className="w-3 h-3 text-[#F5CE38] shrink-0" />
                <span className="hidden xs:inline">Parent Portal</span>
                <span className="text-[#F5CE38] font-semibold text-[9px] underline">Switch to Pupil</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation toolbar (60% Canvas & Surfaces) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
        {/* School Crest & Identity */}
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#1E232B] to-[#2A303C] text-[#F5CE38] flex items-center justify-center font-bold shadow-xs ring-1 ring-slate-200 shrink-0">
            <BookOpen className="w-5 h-5 text-[#F5CE38]" />
          </div>
          <div className="text-left leading-tight min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[#0F141C] font-heading truncate">
              {user.school_name || "Achimota Model Basic & JHS"}
            </div>
            <div className="text-[11px] text-slate-500 font-medium flex items-center space-x-1.5 truncate">
              <span className="text-slate-900 font-semibold">{user.current_class}</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-500">{user.academic_year || "2025/2026"}</span>
            </div>
          </div>
        </div>

        {/* Global Subject Search (Desktop/Tablet) */}
        <div className="flex-1 max-w-xs md:max-w-sm hidden md:block">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="input-subject-search"
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search subject (e.g. Maths, Twi, ICT)..."
              className="w-full h-9 pl-9 pr-8 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-[#0F141C] focus:bg-white focus:outline-none focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30 transition placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons & Profile */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Mobile Search Toggle */}
          <button
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition touch-manipulation"
            aria-label="Toggle Subject Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Terminal Report Sheet Button (10% High-Impact Accent: #F5CE38 Gold) */}
          <button
            id="btn-nav-report-sheet"
            onClick={onOpenTranscript}
            className="inline-flex items-center space-x-1.5 h-9 px-3.5 text-xs font-bold text-[#0F141C] bg-gradient-to-r from-[#F5CE38] to-[#EAB308] hover:from-[#f7d34d] hover:to-[#ebbb1f] rounded-xl transition shadow-xs hover:shadow-sm active:scale-[0.98] touch-manipulation"
            title="Download / Print Official Terminal Report Card"
          >
            <FileText className="w-3.5 h-3.5 text-[#0F141C] shrink-0" />
            <span className="hidden sm:inline">Report Card</span>
            <span className="sm:hidden text-[11px]">Report</span>
          </button>

          {/* BECE Aggregate Predictor (30% Structural) */}
          <button
            id="btn-nav-bece-calc"
            onClick={onOpenSimulator}
            className="hidden sm:inline-flex items-center space-x-1.5 h-9 px-3 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl transition shadow-2xs touch-manipulation"
            title="BECE Best 6 Aggregate & Promotional Predictor"
          >
            <Calculator className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>BECE Calc</span>
          </button>

          {/* School Notices Popover */}
          <div className="relative">
            <button
              id="btn-nav-notices"
              onClick={() => {
                setShowNotices(!showNotices);
                setUnreadCount(0);
              }}
              className="relative p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition touch-manipulation"
              aria-label="View School Announcements"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#F5CE38] text-[#0F141C] font-black text-[9px] rounded-full flex items-center justify-center shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotices && (
              <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto right-auto sm:right-0 top-18 sm:top-auto sm:mt-2 max-w-sm sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-card p-0 z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-[#0F141C] uppercase tracking-wider">
                      School Announcements
                    </span>
                  </div>
                  <button
                    onClick={() => setShowNotices(false)}
                    className="text-slate-400 hover:text-slate-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 bg-white">
                  {notices.map((n) => (
                    <div key={n.id} className="p-3.5 hover:bg-slate-50 text-left transition">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full uppercase">
                          {n.type.replace("_", " ")}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{n.date}</span>
                      </div>
                      <div className="text-xs font-bold text-[#0F141C]">{n.title}</div>
                      <div className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              id="btn-user-profile"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 p-1 sm:px-2.5 sm:py-1 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition touch-manipulation"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1E232B] to-[#2A303C] text-[#F5CE38] flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                {user.avatar_initials || "KM"}
              </div>
              <span className="text-xs font-semibold text-[#0F141C] hidden lg:inline truncate max-w-[100px]">
                {user.full_name.split(" ")[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showProfileMenu && (
              <div className="fixed sm:absolute inset-x-4 sm:inset-x-auto right-auto sm:right-0 top-18 sm:top-auto sm:mt-2 sm:w-68 bg-white border border-slate-200 rounded-2xl shadow-card py-2 z-50 text-left overflow-hidden">
                <div className="px-4 py-3.5 bg-gradient-to-br from-[#1E232B] to-[#2A303C] text-white">
                  <p className="text-xs font-bold text-white">{user.full_name}</p>
                  <p className="text-[11px] text-slate-300 font-mono mt-0.5">Index: {user.student_id}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[11px] text-[#F5CE38] font-bold">{user.current_class}</span>
                    <span className="px-2 py-0.5 bg-[#F5CE38] text-[#1E232B] rounded-full text-[10px] font-bold">
                      {user.role === "student" ? "Pupil" : "Parent"}
                    </span>
                  </div>
                </div>

                <div className="py-1.5 bg-white">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onOpenTranscript();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2.5 font-medium transition"
                  >
                    <FileText className="w-4 h-4 text-slate-500" />
                    <span>Terminal Report Sheet (PDF)</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onOpenSimulator();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2.5 font-medium transition"
                  >
                    <Calculator className="w-4 h-4 text-slate-500" />
                    <span>BECE Aggregate Calculator</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onSwitchRole(user.role === "student" ? "parent" : "student");
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2.5 font-medium transition"
                  >
                    {user.role === "student" ? (
                      <>
                        <Users className="w-4 h-4 text-slate-500" />
                        <span>Switch to Parent Portal</span>
                      </>
                    ) : (
                      <>
                        <GraduationCap className="w-4 h-4 text-slate-500" />
                        <span>Switch to Pupil View</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    id="btn-logout"
                    onClick={onLogout}
                    className="w-full px-4 py-2 text-left text-xs text-rose-600 hover:bg-rose-50 flex items-center space-x-2.5 font-semibold transition"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search Row */}
      {showMobileSearch && (
        <div className="md:hidden px-4 pb-3.5 pt-1 bg-white border-t border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search subject (e.g. Maths, Twi, Science)..."
              className="w-full h-9.5 pl-9 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-xl text-[#0F141C] focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30 placeholder:text-slate-400"
              autoFocus
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
