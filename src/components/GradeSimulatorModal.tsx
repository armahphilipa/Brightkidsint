import React, { useState } from "react";
import { X, Calculator, Sparkles, RefreshCw, School, Star } from "lucide-react";
import { TermGroup } from "../types";

interface GradeSimulatorModalProps {
  terms: TermGroup[];
  currentAggregate: number;
  onClose: () => void;
}

export const GradeSimulatorModal: React.FC<GradeSimulatorModalProps> = ({
  terms,
  currentAggregate,
  onClose,
}) => {
  // Use Term 3 subjects as baseline
  const term3 = terms.find((t) => t.termNumber === 3) || terms[0];
  const subjectsList = term3 ? term3.subjects : [];

  // Core subjects & Electives
  const coreSubjects = subjectsList.filter((s) => s.is_core === 1);
  const electiveSubjects = subjectsList.filter((s) => s.is_core === 0);

  // Simulated grades state: key = subject_code, val = grade number (1 to 9)
  const [simulatedGrades, setSimulatedGrades] = useState<{ [code: string]: number }>({
    ...Object.fromEntries(subjectsList.map((s) => [s.subject_code, s.ges_grade || 1])),
  });

  const handleGradeChange = (code: string, grade: number) => {
    setSimulatedGrades((prev) => ({
      ...prev,
      [code]: grade,
    }));
  };

  const handleBatchPreset = (gradeVal: number) => {
    const updated: { [code: string]: number } = {};
    for (const s of subjectsList) {
      updated[s.subject_code] = gradeVal;
    }
    setSimulatedGrades(updated);
  };

  // Compute BECE Best 6 Aggregate:
  // 1. Sum of ALL 4 Core Subjects
  let coreSum = 0;
  for (const c of coreSubjects) {
    coreSum += simulatedGrades[c.subject_code] ?? 1;
  }

  // 2. Select 2 Best (lowest numbers) from Electives
  const electiveGrades = electiveSubjects
    .map((e) => ({ code: e.subject_code, name: e.subject_name, grade: simulatedGrades[e.subject_code] ?? 1 }))
    .sort((a, b) => a.grade - b.grade);

  const best2Electives = electiveGrades.slice(0, 2);
  const electiveSum = best2Electives.reduce((sum, item) => sum + item.grade, 0);

  const projectedAggregate = coreSum + electiveSum;

  const getPlacementCategory = (agg: number) => {
    if (agg === 6) return { cat: "Category A+ (National Over-Subscribed)", school: "Achimota, PRESEC Legon, Wesley Girls, Prempeh College, Mfantsipim", badge: "bg-amber-100 text-amber-900 border-amber-300 font-bold" };
    if (agg <= 9) return { cat: "Category A Top Tier", school: "Aburi Girls, St. Peter's, Opoku Ware, Holy Child, Mawuli", badge: "bg-[#1E232B] text-white font-semibold" };
    if (agg <= 15) return { cat: "Category B High Choice", school: "Ghana National, St. Augustine's, Accra Academy, Kumasi High", badge: "bg-slate-100 text-slate-800 border-slate-300 font-semibold" };
    if (agg <= 24) return { cat: "Category C Standard Pass", school: "General Senior High & TVET Technical Institutions", badge: "bg-slate-50 text-slate-700 border-slate-200" };
    return { cat: "Weak Pass / Re-sit Recommended", school: "Remedial Program Required", badge: "bg-rose-50 text-rose-800 border-rose-200" };
  };

  const placement = getPlacementCategory(projectedAggregate);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-100 overflow-hidden text-left my-4 sm:my-6 animate-in fade-in zoom-in-95">
        {/* Header (30% Structural: #1E232B with #F5CE38 Gold) */}
        <div className="px-5 sm:px-6 py-4 bg-[#1E232B] text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#F5CE38] text-[#1E232B] flex items-center justify-center font-bold">
              <Calculator className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-white truncate font-heading">
              BECE Aggregate & Placement Predictor
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content (60% Canvas Dominant: #F8FAFD / White) */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto bg-white">
          {/* Aggregate Forecast Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-slate-50/80 border border-slate-200/80 rounded-2xl">
            <div className="sm:border-r border-slate-200 sm:pr-4 border-b sm:border-b-0 pb-3 sm:pb-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Current Term 3 Aggregate
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F141C] mt-1 font-mono">
                Aggregate 0{currentAggregate}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">Verified JHS 2 Assessment</p>
            </div>

            <div className="sm:pl-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Projected WAEC BECE Score</span>
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F141C] mt-1 font-mono">
                <span className="px-3 py-0.5 bg-[#F5CE38] text-[#0F141C] rounded-lg shadow-2xs">
                  {projectedAggregate < 10 ? `Aggregate 0${projectedAggregate}` : `Aggregate ${projectedAggregate}`}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                4 Core ({coreSum}) + 2 Best Electives ({electiveSum})
              </p>
            </div>
          </div>

          {/* Senior High School CSSPS Placement Forecast */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F141C] flex items-center space-x-1.5">
                <School className="w-4 h-4 text-slate-500 shrink-0" />
                <span>CSSPS Senior High Placement Eligibility:</span>
              </span>
              <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${placement.badge}`}>
                {placement.cat}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Sample Target Institutions:</strong> {placement.school}
            </p>
          </div>

          {/* Quick Target Presets */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Target Scenario Presets:
              </span>
              <button
                onClick={() => handleBatchPreset(1)}
                className="text-xs text-amber-700 font-semibold hover:underline flex items-center space-x-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset to Straight Grade 1</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "Straight Grade 1 (Agg 06)", val: 1 },
                { label: "Grade 2 Target (Agg 12)", val: 2 },
                { label: "Grade 3 Target (Agg 18)", val: 3 },
              ].map((p) => (
                <button
                  key={p.val}
                  onClick={() => handleBatchPreset(p.val)}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-50 hover:bg-[#F5CE38] hover:text-[#0F141C] text-slate-700 rounded-xl border border-slate-200 transition touch-manipulation shadow-2xs"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Core Subjects (Mandatory in BECE Aggregate) */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Mandatory 4 Core Subjects (All Included in Aggregate):
            </h4>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50/50">
              {coreSubjects.map((sub) => {
                const currentVal = simulatedGrades[sub.subject_code] ?? 1;
                return (
                  <div key={sub.subject_code} className="p-3 flex flex-col xs:flex-row xs:items-center justify-between gap-2">
                    <div className="text-xs min-w-0">
                      <span className="font-mono font-bold text-[#0F141C] mr-2">{sub.subject_code}</span>
                      <span className="font-semibold text-[#0F141C]">{sub.subject_name}</span>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0 self-end xs:self-center">
                      <span className="text-[11px] text-slate-500 font-medium">Grade:</span>
                      <select
                        value={currentVal}
                        onChange={(e) => handleGradeChange(sub.subject_code, parseInt(e.target.value, 10))}
                        className="h-8.5 px-3 bg-white border border-slate-200 rounded-lg text-xs font-bold text-[#0F141C] focus:outline-none focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                          <option key={g} value={g}>
                            Grade {g} ({g === 1 ? "80-100%" : g === 2 ? "70-79%" : g === 3 ? "65-69%" : g <= 5 ? "Credit" : g <= 7 ? "Pass" : "Fail"})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Elective Subjects (Best 2 Selected Automatically) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Elective Subjects (System Automatically Takes Best 2):
              </h4>
              <span className="text-xs text-amber-900 font-semibold truncate bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                Best 2: {best2Electives.map((b) => `${b.code} (Gr ${b.grade})`).join(", ")}
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              {electiveSubjects.map((sub) => {
                const currentVal = simulatedGrades[sub.subject_code] ?? 1;
                const isSelectedInBest2 = best2Electives.some((b) => b.code === sub.subject_code);

                return (
                  <div
                    key={sub.subject_code}
                    className={`p-3 flex flex-col xs:flex-row xs:items-center justify-between gap-2 ${
                      isSelectedInBest2 ? "bg-amber-50/40" : "bg-white"
                    }`}
                  >
                    <div className="text-xs min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-[#0F141C]">{sub.subject_code}</span>
                        <span className="font-semibold text-[#0F141C]">{sub.subject_name}</span>
                        {isSelectedInBest2 && (
                          <span className="px-2 py-0.5 bg-[#F5CE38] text-[#0F141C] text-[10px] font-bold rounded-full shadow-2xs flex items-center space-x-1">
                            <Star className="w-2.5 h-2.5 fill-[#0F141C]" />
                            <span>Counted in Best 6</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0 self-end xs:self-center">
                      <span className="text-[11px] text-slate-500 font-medium">Grade:</span>
                      <select
                        value={currentVal}
                        onChange={(e) => handleGradeChange(sub.subject_code, parseInt(e.target.value, 10))}
                        className="h-8.5 px-3 bg-white border border-slate-200 rounded-lg text-xs font-bold text-[#0F141C] focus:outline-none focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                          <option key={g} value={g}>
                            Grade {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 bg-[#F5CE38] hover:bg-[#EAB308] text-[#0F141C] rounded-xl text-xs font-bold transition shadow-xs"
          >
            Apply & Done
          </button>
        </div>
      </div>
    </div>
  );
};
