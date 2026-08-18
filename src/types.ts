export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  role: "student" | "parent";
  student_id: string; // Index Number / Pupil ID
  linked_student_id?: string | null;
  school_name: string;
  current_class: string;
  gender?: string;
  academic_year?: string;
  house_name?: string;
  class_teacher?: string;
  headteacher?: string;
  guardian_name?: string;
  guardian_phone?: string;
  avatar_initials?: string;
}

export interface SubjectResult {
  id: string;
  student_id: string;
  academic_year: string;
  term_number: number;
  subject_code: string;
  subject_name: string;
  is_core: number; // 1 = Core (English, Math, Science, Social), 0 = Elective
  class_score_30: number; // SBA / Continuous Assessment (30% or 50%)
  exam_score_70: number; // End of Term Examination (70% or 50%)
  total_score_100: number; // 100% Total Mark
  ges_grade: number; // 1 to 9 GES Stanine scale
  grade_remark: string; // "1 - Excellent", "2 - Very Good", etc.
  subject_position: string; // "1st / 45", "2nd / 45"
  class_highest_mark: number;
  class_lowest_mark: number;
  class_average_mark: number;
  teacher_remarks: string;
}

export interface TermGroup {
  termNumber: number;
  title: string;
  academicYear: string;
  subjects: SubjectResult[];
  totalScore: number;
  totalPossible: number;
  averageScore: number;
  overallPosition: string;
  best6Aggregate: number;
  attendancePresent: number;
  attendanceTotal: number;
  conduct: string;
  attitude: string;
  interest: string;
  classTeacherRemark: string;
  headteacherRemark: string;
  promotedTo?: string | null;
  nextTermBegins: string;
  feesStatus: string;
}

export interface PortalStats {
  currentClass: string;
  academicYear: string;
  overallPosition: string;
  overallRank?: string;
  averageScore: string;
  cumulativeAverage?: number;
  totalScore: number;
  totalPossible: number;
  best6Aggregate: number;
  beceAggregateCategory: string;
  attendancePresent: number;
  attendanceTotal: number;
  attendanceRate: string;
  promotedTo: string;
  grade1Count: number;
  totalDistinctions?: number;
  grade2Count: number;
  totalSubjects: number;
  feesStatus: string;
  nextTermBegins: string;
}

export interface Notice {
  id: string;
  student_id: string;
  title: string;
  message: string;
  date: string;
  type: string;
  is_read: number;
}

export interface ReportCardData {
  educationSystem: string;
  curriculum: string;
  schoolName: string;
  student: {
    full_name: string;
    student_id: string;
    school_name: string;
    current_class: string;
    gender: string;
    academic_year: string;
    house_name: string;
    class_teacher: string;
    headteacher: string;
    guardian_name: string;
    guardian_phone: string;
  };
  summary: {
    term_number: number;
    term_title: string;
    total_score: number;
    total_possible: number;
    average_score: number;
    overall_position: string;
    best_6_aggregate: number;
    attendance_present: number;
    attendance_total: number;
    conduct: string;
    attitude: string;
    interest: string;
    class_teacher_remark: string;
    headteacher_remark: string;
    promoted_to: string | null;
    next_term_begins: string;
    fees_status: string;
  };
  subjects: SubjectResult[];
  gradingScale: {
    grade: number;
    range: string;
    stanine: string;
    remark: string;
  }[];
  verificationStamp: string;
}
