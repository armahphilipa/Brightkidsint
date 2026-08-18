import React, { useState, useEffect } from "react";
import { X, Printer, ShieldCheck, BookOpen, CheckCircle2 } from "lucide-react";
import { ReportCardData } from "../types";

interface OfficialTranscriptModalProps {
  onClose: () => void;
}

const formatScore = (score: number | undefined | null): string => {
  if (typeof score === "number" && !isNaN(score)) {
    return score.toFixed(1);
  }
  return score ? String(score) : "0.0";
};

export const OfficialTranscriptModal: React.FC<OfficialTranscriptModalProps> = ({
  onClose,
}) => {
  const [reportData, setReportData] = useState<ReportCardData | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<number>(3);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("iu_portal_token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(`/api/portal/report-card/${selectedTerm}`, { headers });
        if (res.ok) {
          const data = await res.json();
          setReportData(data);
        }
      } catch (err) {
        console.error("Failed to load report card:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, [selectedTerm]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-100 overflow-hidden text-left my-2 sm:my-4 print:border-none print:shadow-none print:m-0">
        {/* Modal Controls Bar (30% Structural: #1E232B with #F5CE38 Gold) */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#1E232B] text-white flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#F5CE38] text-[#1E232B] flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-white truncate font-heading">
              GES Terminal Report Card & SBA Dossier
            </span>
          </div>

          <div className="flex items-center space-x-2.5 shrink-0">
            {/* Term selector */}
            <div className="flex items-center space-x-1.5 text-xs">
              <span className="text-slate-300 text-xs hidden xs:inline">Term:</span>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(parseInt(e.target.value, 10))}
                className="h-8 px-2.5 bg-slate-800 border border-slate-700 text-white rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#F5CE38]"
              >
                <option value={3}>Term 3 (Promotional)</option>
                <option value={2}>Term 2</option>
                <option value={1}>Term 1</option>
              </select>
            </div>

            {/* 10% High-Impact Accent: #F5CE38 Gold Print Button */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-gradient-to-r from-[#F5CE38] to-[#EAB308] hover:from-[#f7d34d] hover:to-[#ebbb1f] text-[#0F141C] rounded-lg text-xs font-bold transition flex items-center space-x-1.5 touch-manipulation shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Print Report</span>
              <span className="xs:hidden">Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Card Area (60% Canvas Dominant: White) */}
        <div className="p-6 sm:p-10 text-[#0F141C] bg-white max-h-[85vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-6 space-y-6">
          {isLoading || !reportData ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#1E232B] border-t-[#F5CE38] rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-mono">Generating official GES terminal report card...</p>
            </div>
          ) : (
            <>
              {/* Official Ghana Education Service Header */}
              <div className="text-center border-b border-slate-300 pb-5 space-y-1.5">
                {/* Ghana Flag Bar */}
                <div className="flex justify-center mb-2">
                  <div className="flex h-3 w-18 rounded-xs overflow-hidden shadow-xs border border-slate-300">
                    <div className="w-1/3 bg-[#CE1126]"></div>
                    <div className="w-1/3 bg-[#F5CE38] flex items-center justify-center text-[7px] text-black font-black">★</div>
                    <div className="w-1/3 bg-[#006B3F]"></div>
                  </div>
                </div>

                <div className="text-[11px] font-bold tracking-widest uppercase text-slate-600">
                  GHANA EDUCATION SERVICE (GES) · MINISTRY OF EDUCATION
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0F141C] uppercase font-heading">
                  {reportData.schoolName}
                </h1>
                <p className="text-xs text-slate-600">
                  P.O. Box 11, Achimota - Accra, Greater Accra Region · Tel: +233 (0) 302 400 123
                </p>
                <p className="text-xs font-serif italic text-slate-700 font-semibold">
                  Motto: "Knowledge, Discipline & Excellence"
                </p>

                <div className="mt-3 inline-block px-4 py-1 bg-[#1E232B] text-white font-mono font-bold text-xs uppercase tracking-wider rounded-full shadow-xs">
                  OFFICIAL TERMINAL REPORT CARD & SBA DOSSIER
                </div>
              </div>

              {/* Pupil Bio and Summary Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border border-slate-200 p-4 rounded-xl bg-slate-50/70">
                <div>
                  <span className="text-slate-500 text-[11px] block">Pupil's Full Name:</span>
                  <span className="font-bold text-[#0F141C] text-xs">{reportData.student.full_name}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Student Index No.:</span>
                  <span className="font-mono font-bold text-[#0F141C] text-xs">{reportData.student.student_id}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Class / Stream:</span>
                  <span className="font-bold text-[#0F141C] text-xs">{reportData.student.current_class}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Academic Year:</span>
                  <span className="font-semibold text-[#0F141C] text-xs">{reportData.student.academic_year}</span>
                </div>

                <div>
                  <span className="text-slate-500 text-[11px] block">Term:</span>
                  <span className="font-semibold text-[#0F141C] text-xs">{reportData.summary.term_title}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Position in Class:</span>
                  <span className="font-bold text-[#0F141C] text-xs">{reportData.summary.overall_position}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Terminal Average:</span>
                  <span className="font-mono font-bold text-[#0F141C] text-xs">{reportData.summary.average_score}%</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">BECE Aggregate:</span>
                  <span className="font-mono font-bold text-[#0F141C] text-xs bg-[#F5CE38] px-2 py-0.5 rounded-md inline-block">
                    Aggregate 0{reportData.summary.best_6_aggregate}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 text-[11px] block">Attendance:</span>
                  <span className="font-mono text-[#0F141C] text-[11px]">
                    {reportData.summary.attendance_present} / {reportData.summary.attendance_total} Days
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">House:</span>
                  <span className="text-[#0F141C] text-[11px]">{reportData.student.house_name}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Class Teacher:</span>
                  <span className="text-[#0F141C] text-[11px]">{reportData.student.class_teacher}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">Fees Status:</span>
                  <span className="font-semibold text-[#0F141C] text-[11px]">{reportData.summary.fees_status}</span>
                </div>
              </div>

              {/* Subject Results Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs border-collapse min-w-[620px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-2.5 border-b border-slate-200 text-left">Code</th>
                      <th className="p-2.5 border-b border-slate-200 text-left">Subject Description</th>
                      <th className="p-2.5 border-b border-slate-200 text-center">Class SBA (30%)</th>
                      <th className="p-2.5 border-b border-slate-200 text-center">Exam Mark (70%)</th>
                      <th className="p-2.5 border-b border-slate-200 text-center">Total (100%)</th>
                      <th className="p-2.5 border-b border-slate-200 text-center">Grade</th>
                      <th className="p-2.5 border-b border-slate-200 text-center">Rank</th>
                      <th className="p-2.5 border-b border-slate-200 text-left">Teacher's Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.subjects.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-mono font-bold text-[#0F141C]">
                          {sub.subject_code}
                        </td>
                        <td className="p-2.5 font-semibold text-[#0F141C]">
                          {sub.subject_name} {sub.is_core === 1 ? "(Core)" : "(Elective)"}
                        </td>
                        <td className="p-2.5 text-center font-mono text-slate-700">
                          {formatScore(sub.class_score_30)}
                        </td>
                        <td className="p-2.5 text-center font-mono text-slate-700">
                          {formatScore(sub.exam_score_70)}
                        </td>
                        <td className="p-2.5 text-center font-mono font-bold text-[#0F141C]">
                          {formatScore(sub.total_score_100)}%
                        </td>
                        <td className="p-2.5 text-center font-mono font-bold">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] ${
                              sub.ges_grade === 1
                                ? "bg-[#F5CE38] text-[#0F141C] font-bold"
                                : sub.ges_grade === 2
                                ? "bg-[#1E232B] text-white"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            Grade {sub.ges_grade}
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-mono text-slate-700">
                          {sub.subject_position}
                        </td>
                        <td className="p-2.5 text-slate-600 italic font-medium text-[11px]">
                          {sub.teacher_remarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* GES Stanine Grading Scale Reference */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 text-[10px]">
                <span className="font-bold uppercase tracking-wider text-slate-700 block mb-1">
                  Ghana Education Service (GES) Stanine Grading Key:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-slate-600">
                  <div><strong>1 (80-100%):</strong> Excellent</div>
                  <div><strong>2 (70-79%):</strong> Very Good</div>
                  <div><strong>3 (65-69%):</strong> Good</div>
                  <div><strong>4 (60-64%):</strong> Credit</div>
                  <div><strong>5 (55-59%):</strong> Credit</div>
                  <div><strong>6 (50-54%):</strong> Pass</div>
                  <div><strong>7 (45-49%):</strong> Pass</div>
                  <div><strong>8 (40-44%):</strong> Weak Pass</div>
                  <div><strong>9 (0-39%):</strong> Fail</div>
                  <div><strong>BECE:</strong> 4 Core + 2 Electives</div>
                </div>
              </div>

              {/* Conduct, Character, Attitude & Interest */}
              <div className="border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="font-bold text-[#0F141C] block">Conduct / Discipline:</span>
                    <p className="text-slate-600 mt-1">{reportData.summary.conduct}</p>
                  </div>
                  <div>
                    <span className="font-bold text-[#0F141C] block">Attitude to Learning:</span>
                    <p className="text-slate-600 mt-1">{reportData.summary.attitude}</p>
                  </div>
                  <div>
                    <span className="font-bold text-[#0F141C] block">Co-Curricular Interest:</span>
                    <p className="text-slate-600 mt-1">{reportData.summary.interest}</p>
                  </div>
                </div>
              </div>

              {/* Promotion & Administrative Decisions */}
              <div className="border border-slate-300 rounded-2xl p-5 text-xs space-y-4 bg-white shadow-2xs">
                {reportData.summary.promoted_to && (
                  <div className="p-3 bg-gradient-to-r from-amber-500/15 to-amber-500/5 border border-amber-300 text-[#0F141C] rounded-xl font-bold flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs tracking-wider text-amber-900 uppercase">PROMOTION DECISION:</span>
                    <span className="text-xs sm:text-sm uppercase tracking-wide font-extrabold text-[#0F141C]">
                      PROMOTED TO {reportData.summary.promoted_to}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-1.5">
                    <span className="font-bold text-[#0F141C] block">Class Teacher's Remark:</span>
                    <p className="italic text-slate-600">"{reportData.summary.class_teacher_remark}"</p>
                    <div className="pt-4 border-b border-dashed border-slate-300 w-44"></div>
                    <span className="text-[11px] text-slate-500 block">Signature: {reportData.student.class_teacher}</span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-bold text-[#0F141C] block">Headteacher's Endorsement & Seal:</span>
                    <p className="italic text-slate-600">"{reportData.summary.headteacher_remark}"</p>
                    <div className="pt-2 flex items-center space-x-3">
                      <div className="w-14 h-14 rounded-full border-2 border-amber-600 bg-amber-100 flex flex-col items-center justify-center text-center p-1 text-[7px] font-black text-amber-950 rotate-[-6deg] shrink-0 shadow-xs">
                        <span>OFFICIAL</span>
                        <span>GES SEAL</span>
                        <span>★ PASSED ★</span>
                      </div>
                      <div>
                        <div className="border-b border-dashed border-slate-300 w-40"></div>
                        <span className="text-[11px] text-slate-500 block mt-1">
                          {reportData.student.headteacher}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-500">
                  <span>Next Term Resumption: <strong className="text-[#0F141C] font-semibold">{reportData.summary.next_term_begins}</strong></span>
                  <span className="font-mono text-slate-400 text-[10px]">Verification: {reportData.verificationStamp}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between print:hidden">
          <span className="text-xs text-slate-500 font-mono hidden xs:inline">
            GES Standard-Based Assessment
          </span>
          <button
            onClick={onClose}
            className="w-full xs:w-auto px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
};
