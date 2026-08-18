import React from "react";
import { User, PortalStats } from "../types";
import {
  Award,
  TrendingUp,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Layers,
  Star,
  ArrowLeft,
  User as UserIcon
} from "lucide-react";

interface ExamProgressHeaderProps {
  user: User;
  stats: PortalStats;
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const ExamProgressHeader: React.FC<ExamProgressHeaderProps> = ({
  user,
  stats,
  selectedFilter,
  onSelectFilter,
}) => {
  return (
    <div className="space-y-4 sm:space-y-5 text-left">
      {/* Top IU / GES "Exam progress" Header Bar (Matches reference screenshot) */}
      <div className="flex items-center justify-between py-2 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onSelectFilter("all")}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 transition"
            title="Reset Filters / Go Back"
          >
            <ArrowLeft className="w-5 h-5 text-slate-800" />
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F141C] font-heading tracking-tight">
            Exam progress
          </h1>
        </div>

        <div className="flex items-center space-x-2">
          <div className="hidden xs:flex flex-col text-right">
            <span className="text-xs font-bold text-[#0F141C]">{user.full_name}</span>
            <span className="text-[10px] text-slate-500 font-mono">{user.student_id}</span>
          </div>
          <div className="w-8 h-8 rounded-full border border-slate-300 bg-white flex items-center justify-center text-slate-700 shadow-2xs">
            <UserIcon className="w-4 h-4 text-slate-700" />
          </div>
        </div>
      </div>

      {/* Pupil Profile Banner */}
      <div className="p-4 sm:p-5 bg-white border border-slate-200 rounded-xl shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center space-x-3.5 sm:space-x-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1E232B] to-[#2A303C] text-[#F5CE38] flex flex-col items-center justify-center font-bold text-sm shadow-xs ring-2 ring-[#F5CE38]/30 shrink-0">
            <span>{user.avatar_initials || "KM"}</span>
            <span className="text-[7px] text-white/80 font-black uppercase tracking-wider -mt-0.5">PUPIL</span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#0F141C] font-heading tracking-tight truncate">
                {user.full_name}
              </h2>
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5CE38] text-[#0F141C] shadow-2xs">
                <span>{user.current_class}</span>
              </span>
            </div>

            <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Index: <strong className="font-mono text-[#0F141C] font-bold">{user.student_id}</strong></span>
              <span className="text-slate-300 hidden xs:inline">•</span>
              <span>House: <strong className="text-slate-800 font-semibold">{user.house_name}</strong></span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="hidden sm:inline">Teacher: <strong className="text-slate-800 font-semibold">{user.class_teacher}</strong></span>
            </div>
          </div>
        </div>

        {/* Promotion Status Badge */}
        <div className="flex items-center space-x-3 bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-[#F5CE38]/40 p-2.5 sm:p-3 rounded-lg shrink-0">
          <div className="w-7 h-7 rounded-md bg-[#F5CE38] text-[#0F141C] flex items-center justify-center font-black shadow-xs shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-xs text-left">
            <span className="text-[10px] uppercase font-bold text-amber-900 tracking-wider block">Official Promotion Status</span>
            <span className="font-bold text-[#0F141C] text-xs">
              Promoted to Basic 9 (JHS 3)
            </span>
          </div>
        </div>
      </div>

      {/* 4 Ghanaian Academic KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. BECE Best 6 Aggregate */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs transition text-left">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              BECE Aggregate
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono text-[#0F141C] flex items-baseline space-x-1.5">
            <span>0{stats.best6Aggregate}</span>
            <span className="text-xs font-normal text-slate-400">/ Best 6</span>
          </div>
          <div className="mt-2 flex items-center">
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 bg-amber-100 text-amber-900 rounded-full font-bold text-[10px]">
              <Star className="w-3 h-3 fill-amber-500 text-amber-600" />
              <span>Distinction Track</span>
            </span>
          </div>
        </div>

        {/* 2. Cumulative Annual Average */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs transition text-left">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Annual Average
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono text-[#0F141C]">
            {typeof stats.cumulativeAverage === "number"
              ? `${stats.cumulativeAverage.toFixed(1)}%`
              : stats.averageScore?.includes("%")
              ? stats.averageScore
              : `${Number(stats.averageScore || 84.3).toFixed(1)}%`}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium">
            Cumulative across 3 terms
          </div>
        </div>

        {/* 3. Stream Position & Rank */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs transition text-left">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Class Position
            </span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-800 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#0F141C] font-mono">
            {stats.overallRank || stats.overallPosition || "2nd / 45"}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium">
            Stream Rank (Term 3)
          </div>
        </div>

        {/* 4. Distinction Grade 1 Subjects Count */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs transition text-left">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Distinctions (Gr 1)
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono text-[#0F141C]">
            {stats.totalDistinctions ?? stats.grade1Count ?? 6}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {stats.totalSubjects || 9}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium">
            Subjects scoring ≥ 80.0%
          </div>
        </div>
      </div>

      {/* Quick Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5 mr-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>

          {[
            { id: "all", label: "All Subjects (9)" },
            { id: "core", label: "4 Core Subjects" },
            { id: "grade1", label: "Distinction (Grade 1)" },
            { id: "grade2", label: "Very Good (Grade 2)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelectFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs rounded-full font-semibold transition touch-manipulation shadow-2xs ${
                selectedFilter === tab.id
                  ? "bg-[#1E232B] text-white shadow-sm ring-1 ring-slate-800"
                  : "bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-slate-500 font-mono hidden sm:flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#F5CE38]"></span>
          <span>SBA: 30% Continuous | Exam: 70% Terminal</span>
        </div>
      </div>
    </div>
  );
};
