import React, { useState } from "react";
import { X, BarChart2, BookOpen, MessageSquare, CheckCircle2, Send, Star, User } from "lucide-react";
import { SubjectResult } from "../types";

interface CourseDetailModalProps {
  subject: SubjectResult;
  onClose: () => void;
  onSendInquiry: (subjectId: string, recipient: string, inquiryType: string, message: string) => Promise<void>;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({
  subject,
  onClose,
  onSendInquiry,
}) => {
  const [inquiryType, setInquiryType] = useState("Academic Clarification");
  const [recipient, setRecipient] = useState("Subject Teacher");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSendInquiry(subject.subject_code, recipient, inquiryType, message);
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to submit inquiry");
    } finally {
      setIsSubmitting(false);
    }
  };

  // SBA Estimate breakdown for display
  const classScore = typeof subject.class_score_30 === "number" ? subject.class_score_30 : Number(subject.class_score_30) || 0;
  const examScore = typeof subject.exam_score_70 === "number" ? subject.exam_score_70 : Number(subject.exam_score_70) || 0;
  const totalScore = typeof subject.total_score_100 === "number" ? subject.total_score_100 : Number(subject.total_score_100) || (classScore + examScore);

  const testScore = (classScore * 0.35).toFixed(1);
  const projectScore = (classScore * 0.35).toFixed(1);
  const homeworkScore = (classScore * 0.30).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-100 overflow-hidden text-left my-4 sm:my-6 animate-in fade-in zoom-in-95">
        {/* Header (30% Structural: #1E232B with #F5CE38 Gold) */}
        <div className="px-5 sm:px-6 py-4 bg-[#1E232B] text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#F5CE38] text-[#1E232B] flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-100 font-heading">
              GES Subject Assessment Dossier
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition touch-manipulation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body (60% Canvas Dominant: #F8FAFD / White) */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto bg-white">
          {/* Subject Title & Code */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 bg-[#1E232B] text-white rounded-full">
                {subject.subject_code}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                Term {subject.term_number}
              </span>
              {subject.is_core === 1 ? (
                <span className="text-xs font-bold px-2.5 py-0.5 bg-amber-100 text-amber-900 rounded-full border border-amber-300">
                  Core Subject
                </span>
              ) : (
                <span className="text-xs font-medium px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                  Elective Subject
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-[#0F141C] mt-2 font-heading">
              {subject.subject_name}
            </h3>
          </div>

          {/* Assessment Score Grid */}
          <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50/80 border border-slate-200/80 rounded-2xl text-center">
            <div className="border-r border-slate-200 pr-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Class SBA (30%)
              </span>
              <div className="text-lg sm:text-2xl font-extrabold text-[#0F141C] mt-1 font-mono">
                {classScore.toFixed(1)}
              </div>
              <span className="text-[10px] text-slate-400 font-medium hidden xs:inline">Continuous</span>
            </div>

            <div className="border-r border-slate-200 pr-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Exam (70%)
              </span>
              <div className="text-lg sm:text-2xl font-extrabold text-[#0F141C] mt-1 font-mono">
                {examScore.toFixed(1)}
              </div>
              <span className="text-[10px] text-slate-400 font-medium hidden xs:inline">Terminal Paper</span>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Total (100%)
              </span>
              <div className="text-lg sm:text-2xl font-extrabold text-[#0F141C] mt-1 font-mono">
                {totalScore.toFixed(1)}%
              </div>
              <div className="mt-1">
                <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 font-bold text-xs rounded-full ${
                  subject.ges_grade === 1
                    ? "bg-gradient-to-r from-[#F5CE38] to-[#EAB308] text-[#0F141C] shadow-2xs"
                    : "bg-[#1E232B] text-white"
                }`}>
                  <span>Grade {subject.ges_grade}</span>
                  {subject.ges_grade === 1 && <Star className="w-3 h-3 fill-[#0F141C] text-[#0F141C]" />}
                </span>
              </div>
            </div>
          </div>

          {/* Continuous Assessment (SBA) Component Breakdown */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              School-Based Assessment (SBA) Breakdown:
            </h4>
            <div className="grid grid-cols-1 xs:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-slate-500 text-[11px] block font-medium">Class Tests (10%)</span>
                <span className="font-mono font-bold text-[#0F141C] text-sm">{testScore} / 10.0</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-slate-500 text-[11px] block font-medium">Projects (10%)</span>
                <span className="font-mono font-bold text-[#0F141C] text-sm">{projectScore} / 10.0</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-slate-500 text-[11px] block font-medium">Homework (10%)</span>
                <span className="font-mono font-bold text-[#0F141C] text-sm">{homeworkScore} / 10.0</span>
              </div>
            </div>
          </div>

          {/* Class Benchmark Comparison */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
              <BarChart2 className="w-4 h-4 text-slate-500" />
              <span>Class Performance Benchmarks (Stream of 45):</span>
            </h4>

            <div className="grid grid-cols-2 xs:grid-cols-4 gap-2.5 text-center text-xs">
              <div className="p-2.5 bg-amber-50 text-amber-900 rounded-xl border border-amber-200 font-bold">
                <span className="text-[10px] text-amber-700 block font-semibold">Pupil Mark</span>
                <span className="font-mono font-extrabold text-sm text-amber-950">
                  {subject.total_score_100}%
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-[10px] text-slate-500 font-medium block">Class Highest</span>
                <span className="font-mono font-bold text-[#0F141C] text-sm">
                  {subject.class_highest_mark}%
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-[10px] text-slate-500 font-medium block">Class Average</span>
                <span className="font-mono font-bold text-[#0F141C] text-sm">
                  {subject.class_average_mark}%
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl">
                <span className="text-[10px] text-slate-500 font-medium block">Class Rank</span>
                <span className="font-mono font-extrabold text-[#0F141C] text-sm">
                  {subject.subject_position}
                </span>
              </div>
            </div>
          </div>

          {/* Teacher's Remarks */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl">
            <span className="text-xs font-bold text-[#0F141C] block mb-1">
              Subject Teacher's Assessment Remarks:
            </span>
            <p className="text-xs text-slate-600 italic leading-relaxed font-medium">
              "{subject.teacher_remarks}"
            </p>
          </div>

          {/* Send Inquiry to Teacher Form */}
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center space-x-1.5">
              <MessageSquare className="w-4 h-4 text-slate-500" />
              <span>Send Message to Teacher / Administration</span>
            </h4>

            {submitted ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center space-x-2.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Your message has been forwarded to the school administration.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Recipient
                    </label>
                    <select
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full h-9.5 px-3 border border-slate-200 rounded-xl bg-slate-50 text-xs text-[#0F141C] focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30"
                    >
                      <option value="Subject Teacher">Subject Teacher ({subject.subject_name})</option>
                      <option value="Class Teacher">Class Teacher (Mr. Emmanuel Kwakye)</option>
                      <option value="Headteacher">Headteacher (Mrs. Beatrice Osei-Tutu)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Topic
                    </label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full h-9.5 px-3 border border-slate-200 rounded-xl bg-slate-50 text-xs text-[#0F141C] focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30"
                    >
                      <option value="Academic Clarification">Academic Clarification / SBA</option>
                      <option value="Homework / Project Advice">Homework / Project Advice</option>
                      <option value="PTA Consultation Request">PTA Consultation Request</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Message Note
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message for the teacher or headteacher..."
                    className="w-full p-3 border border-slate-200 bg-slate-50 rounded-xl text-xs text-[#0F141C] focus:outline-none focus:bg-white focus:border-[#1E232B] focus:ring-2 focus:ring-[#F5CE38]/30 resize-none"
                  />
                </div>

                {submitError && (
                  <p className="text-rose-600 text-[11px] font-semibold">{submitError}</p>
                )}

                <div className="flex justify-end">
                  {/* 10% High-Impact Accent: #F5CE38 Gold CTA */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-[#F5CE38] to-[#EAB308] hover:from-[#f7d34d] hover:to-[#ebbb1f] text-[#0F141C] rounded-xl font-bold text-xs shadow-xs hover:shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50 touch-manipulation"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? "Sending..." : "Submit Message"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition touch-manipulation"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
