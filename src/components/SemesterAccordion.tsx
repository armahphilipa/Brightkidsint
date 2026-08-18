import React, { useState } from "react";
import { TermGroup, SubjectResult } from "../types";
import {
  ChevronDown,
  ChevronUp,
  Star,
  Info,
  Layers,
  FileSpreadsheet
} from "lucide-react";

interface SemesterAccordionProps {
  terms: TermGroup[];
  onSelectSubject: (subject: SubjectResult) => void;
  filterStatus: string;
  searchTerm: string;
}

const formatScore = (score: number | undefined | null): string => {
  if (typeof score === "number" && !isNaN(score)) {
    return score.toFixed(0);
  }
  return score ? String(score) : "0";
};

export const SemesterAccordion: React.FC<SemesterAccordionProps> = ({
  terms,
  onSelectSubject,
  filterStatus,
  searchTerm,
}) => {
  // By default, open all terms or latest term in vertical stack
  const [openTerms, setOpenTerms] = useState<{ [key: number]: boolean }>({
    3: true,
    2: true,
    1: true,
  });

  // Display naming preference: "Semester" vs "Term"
  const [namingStyle, setNamingStyle] = useState<"semester" | "term">("semester");

  const toggleTerm = (termNum: number) => {
    setOpenTerms((prev) => ({
      ...prev,
      [termNum]: !prev[termNum],
    }));
  };

  const expandAll = () => {
    const allOpen: { [key: number]: boolean } = {};
    terms.forEach((t) => {
      allOpen[t.termNumber] = true;
    });
    setOpenTerms(allOpen);
  };

  const collapseAll = () => {
    const allClosed: { [key: number]: boolean } = {};
    terms.forEach((t) => {
      allClosed[t.termNumber] = false;
    });
    setOpenTerms(allClosed);
  };

  const filterSubject = (subject: SubjectResult) => {
    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchesTitle = subject.subject_name.toLowerCase().includes(term);
      const matchesCode = subject.subject_code.toLowerCase().includes(term);
      const matchesTeacher = subject.teacher_remarks.toLowerCase().includes(term);
      if (!matchesTitle && !matchesCode && !matchesTeacher) return false;
    }

    // Category filter
    if (filterStatus === "core") return subject.is_core === 1;
    if (filterStatus === "grade1") return subject.ges_grade === 1;
    if (filterStatus === "grade2") return subject.ges_grade === 2;

    return true;
  };

  // Sort terms in vertical order: Term 3 (or Semester 3), Term 2, Term 1, etc.
  const sortedTerms = [...terms].sort((a, b) => b.termNumber - a.termNumber);

  return (
    <div className="space-y-6 text-left">
      {/* Top View Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center space-x-2 text-xs text-slate-600">
          <FileSpreadsheet className="w-4 h-4 text-slate-500" />
          <span className="font-semibold text-[#0F141C]">Results in Vertical Order</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500 font-mono text-[11px]">IU / GES Academic Grid</span>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          {/* Label selector */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
            <button
              onClick={() => setNamingStyle("semester")}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                namingStyle === "semester"
                  ? "bg-[#1E232B] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semester Format
            </button>
            <button
              onClick={() => setNamingStyle("term")}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                namingStyle === "term"
                  ? "bg-[#1E232B] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Term Format
            </button>
          </div>

          <button
            onClick={expandAll}
            className="text-[11px] font-medium text-slate-600 hover:text-[#0F141C] underline decoration-slate-300 px-1"
          >
            Expand All
          </button>
          <span className="text-slate-300">|</span>
          <button
            onClick={collapseAll}
            className="text-[11px] font-medium text-slate-600 hover:text-[#0F141C] underline decoration-slate-300 px-1"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Vertical Stack of Semester / Term Cards */}
      <div className="space-y-6">
        {sortedTerms.map((term) => {
          const isOpen = openTerms[term.termNumber] ?? false;
          const visibleSubjects = term.subjects.filter(filterSubject);

          const headerTitle =
            namingStyle === "semester"
              ? `${term.termNumber}. Semester`
              : term.title || `Term ${term.termNumber}`;

          return (
            <div
              key={term.termNumber}
              className="bg-white border border-slate-300 rounded-lg shadow-sm overflow-hidden transition"
            >
              {/* Card Header (Matches the reference image: Orange/Rust text + Boxed toggle button) */}
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between bg-white">
                <div className="flex items-center space-x-3">
                  <h3 className="text-base sm:text-lg font-bold text-[#D9531E] tracking-tight">
                    {headerTitle}
                  </h3>
                  {term.termNumber === 3 && (
                    <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[10px] font-bold">
                      <span>Promotional Term</span>
                    </span>
                  )}
                </div>

                {/* Boxed Chevron Toggle Button (Matches reference image [ ˅ ]) */}
                <button
                  onClick={() => toggleTerm(term.termNumber)}
                  aria-label={`Toggle ${headerTitle}`}
                  className="w-9 h-8 rounded border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 transition shadow-2xs touch-manipulation"
                >
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-700" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-700" />
                  )}
                </button>
              </div>

              {/* Dark Horizontal Dividing Line (Matches reference screenshot) */}
              <div className="h-1 bg-[#1E2E3E] w-full"></div>

              {/* Card Content / Grid Table */}
              {isOpen && (
                <div className="p-3 sm:p-5 bg-white">
                  {/* Results Grid Table with explicit vertical & horizontal gridlines */}
                  <div className="overflow-x-auto border border-slate-300 rounded-sm">
                    <table className="w-full text-left text-xs border-collapse min-w-[720px]">
                      <thead>
                        <tr className="bg-white text-slate-700 font-bold border-b border-slate-300">
                          {/* ID Column */}
                          <th className="py-3 px-3 font-bold border-r border-slate-300 w-24 text-slate-800">
                            ID
                          </th>
                          {/* Module / Course Column */}
                          <th className="py-3 px-3 font-bold border-r border-slate-300 min-w-[200px] text-slate-800">
                            Module / Course
                          </th>
                          {/* Class Score (30%) */}
                          <th className="py-3 px-2 text-center font-bold border-r border-slate-300 w-24 text-slate-800">
                            <div>Class Score</div>
                            <div className="text-[10px] font-normal text-slate-500">(30%)</div>
                          </th>
                          {/* Exam Score (70%) */}
                          <th className="py-3 px-2 text-center font-bold border-r border-slate-300 w-24 text-slate-800">
                            <div>Exam Score</div>
                            <div className="text-[10px] font-normal text-slate-500">(70%)</div>
                          </th>
                          {/* Total Score (100%) */}
                          <th className="py-3 px-2 text-center font-bold border-r border-slate-300 w-24 text-slate-800">
                            <div>Total Score</div>
                            <div className="text-[10px] font-normal text-slate-500">(100%)</div>
                          </th>
                          {/* Position Column */}
                          <th className="py-3 px-2 text-center font-bold border-r border-slate-300 w-24 text-slate-800">
                            Position
                          </th>
                          {/* Grade Column */}
                          <th className="py-3 px-2 text-center font-bold w-20 text-slate-800">
                            Grade
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300 bg-white">
                        {visibleSubjects.length === 0 ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="py-8 text-center text-slate-400 italic text-xs"
                            >
                              No modules/subjects match the selected filter.
                            </td>
                          </tr>
                        ) : (
                          visibleSubjects.map((sub, idx) => {
                            const isPassing = sub.ges_grade <= 6;
                            const totalMark = Math.round(
                              typeof sub.total_score_100 === "number"
                                ? sub.total_score_100
                                : Number(sub.total_score_100) || 0
                            );
                            const classScore = Number(sub.class_score_30 ?? 0);
                            const examScore = Number(sub.exam_score_70 ?? 0);

                            // Format position string (e.g. "1st / 45" into parts)
                            const posMatch = sub.subject_position ? sub.subject_position.match(/(\d+(?:st|nd|rd|th))\s*(?:\/\s*(\d+))?/) : null;
                            const rankNum = posMatch ? posMatch[1] : (sub.subject_position || "1st");
                            const classTotal = posMatch && posMatch[2] ? posMatch[2] : "45";

                            return (
                              <tr
                                key={sub.id || idx}
                                onClick={() => onSelectSubject(sub)}
                                className="hover:bg-slate-50/80 transition cursor-pointer border-b border-slate-300 group"
                              >
                                {/* Column 1: ID */}
                                <td className="py-3 px-3 font-mono font-medium text-slate-800 border-r border-slate-300 whitespace-nowrap group-hover:text-blue-700">
                                  {sub.subject_code}
                                </td>

                                {/* Column 2: Module / Course Title */}
                                <td className="py-3 px-3 font-medium text-slate-900 border-r border-slate-300">
                                  <div className="flex flex-col">
                                    <span className="font-semibold text-[#0F141C]">
                                      {sub.subject_name}
                                    </span>
                                    <span className="text-[11px] text-slate-500 italic mt-0.5 truncate max-w-sm">
                                      {sub.teacher_remarks}
                                    </span>
                                  </div>
                                </td>

                                {/* Column 3: Class Score (30%) */}
                                <td className="py-3 px-2 text-center font-mono font-semibold text-slate-800 border-r border-slate-300 align-middle">
                                  <div className="flex flex-col items-center justify-center">
                                    <span className="text-slate-900 font-bold">
                                      {classScore % 1 === 0 ? classScore.toFixed(0) : classScore.toFixed(1)}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-normal">/ 30</span>
                                  </div>
                                </td>

                                {/* Column 4: Exam Score (70%) */}
                                <td className="py-3 px-2 text-center font-mono font-semibold text-slate-800 border-r border-slate-300 align-middle">
                                  <div className="flex flex-col items-center justify-center">
                                    <span className="text-slate-900 font-bold">
                                      {examScore % 1 === 0 ? examScore.toFixed(0) : examScore.toFixed(1)}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-normal">/ 70</span>
                                  </div>
                                </td>

                                {/* Column 5: Total Score (100%) */}
                                <td className="py-3 px-2 text-center font-mono font-bold text-slate-900 border-r border-slate-300 align-middle">
                                  <div className="flex flex-col items-center justify-center">
                                    <span className="text-[#0F141C] font-extrabold text-sm">
                                      {totalMark}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-normal">/ 100</span>
                                  </div>
                                </td>

                                {/* Column 6: Position (Circular Badge matching screenshot) */}
                                <td className="py-3 px-2 text-center border-r border-slate-300 align-middle">
                                  <div className="flex justify-center items-center">
                                    <div className="w-12 h-12 rounded-full bg-[#EEF3F8] border border-slate-200/80 flex flex-col items-center justify-center text-[11px] font-mono leading-tight shadow-2xs">
                                      <span className="font-bold text-slate-900 leading-none">{rankNum}</span>
                                      <span className="text-[9px] text-slate-400 leading-none my-0.5">/</span>
                                      <span className="text-[10px] text-slate-700 font-medium leading-none">{classTotal}</span>
                                    </div>
                                  </div>
                                </td>

                                {/* Column 7: Grade */}
                                <td className="py-3 px-2 text-center font-mono font-bold text-slate-900 align-middle">
                                  <div className="flex items-center justify-center space-x-1">
                                    <span>
                                      {sub.ges_grade === 1
                                        ? "1,0"
                                        : sub.ges_grade === 2
                                        ? "2,0"
                                        : `${sub.ges_grade},0`}
                                    </span>
                                    {sub.ges_grade === 1 && (
                                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 inline" />
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Term Academic Summary Footer Box */}
                  <div className="mt-4 p-3 sm:p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
                      <span>
                        Semester Average: <strong className="text-[#D9531E] font-bold">{term.averageScore}%</strong>
                      </span>
                      <span className="text-slate-300 hidden sm:inline">•</span>
                      <span>
                        Stream Rank: <strong className="text-[#0F141C] font-semibold">{term.overallPosition}</strong>
                      </span>
                      <span className="text-slate-300 hidden sm:inline">•</span>
                      <span>
                        BECE Best 6: <strong className="text-[#0F141C] font-bold">0{term.best6Aggregate}</strong>
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center space-x-1">
                      <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Click any row for continuous assessment (SBA) dossier</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
