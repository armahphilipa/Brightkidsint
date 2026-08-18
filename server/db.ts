import initSqlJs, { Database } from "sql.js";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

const DB_FILE = path.join(process.cwd(), "database.sqlite");

let dbInstance: Database | null = null;

export async function getDb(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const SQL = await initSqlJs({});

  if (fs.existsSync(DB_FILE)) {
    try {
      const fileBuffer = fs.readFileSync(DB_FILE);
      dbInstance = new SQL.Database(fileBuffer);
    } catch (err) {
      console.warn("Failed to load existing database, initializing new:", err);
      dbInstance = new SQL.Database();
    }
  } else {
    dbInstance = new SQL.Database();
  }

  initSchemaAndSeed(dbInstance);
  saveDb();
  return dbInstance;
}

export function saveDb() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE, buffer);
  } catch (err) {
    console.error("Failed to save SQLite database:", err);
  }
}

function initSchemaAndSeed(db: Database) {
  // Drop older university tables if switching schemas cleanly
  db.run(`
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS subject_results;
    DROP TABLE IF EXISTS term_summaries;
    DROP TABLE IF EXISTS school_notices;
    DROP TABLE IF EXISTS courses_and_results;
    DROP TABLE IF EXISTS portal_notices;
  `);

  // Create tables for Ghana Basic & JHS School Education System
  db.run(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'parent')),
      student_id TEXT NOT NULL,
      linked_student_id TEXT,
      school_name TEXT NOT NULL,
      current_class TEXT NOT NULL,
      gender TEXT DEFAULT 'Male',
      academic_year TEXT DEFAULT '2025/2026',
      house_name TEXT DEFAULT 'Aggrey House (Yellow)',
      class_teacher TEXT DEFAULT 'Mr. Emmanuel Kwakye (B.Ed Basic Ed)',
      headteacher TEXT DEFAULT 'Mrs. Beatrice Osei-Tutu (M.Ed)',
      guardian_name TEXT DEFAULT 'Mr. & Mrs. Kwabena Boateng',
      guardian_phone TEXT DEFAULT '+233 24 456 7890',
      avatar_initials TEXT DEFAULT 'KM',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE subject_results (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      academic_year TEXT NOT NULL,
      term_number INTEGER NOT NULL,
      subject_code TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      is_core INTEGER NOT NULL DEFAULT 1, -- 1 = Core, 0 = Elective
      class_score_30 REAL NOT NULL, -- SBA (30% Continuous Assessment)
      exam_score_70 REAL NOT NULL, -- End of Term Exam (70%)
      total_score_100 REAL NOT NULL, -- Total Mark out of 100
      ges_grade INTEGER NOT NULL, -- GES Stanine Grade 1 - 9 (1 is highest, 9 is fail)
      grade_remark TEXT NOT NULL, -- e.g. "1 - Excellent", "2 - Very Good", etc.
      subject_position TEXT NOT NULL, -- e.g. "2nd / 45"
      class_highest_mark REAL NOT NULL,
      class_lowest_mark REAL NOT NULL,
      class_average_mark REAL NOT NULL,
      teacher_remarks TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE term_summaries (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      academic_year TEXT NOT NULL,
      term_number INTEGER NOT NULL,
      term_title TEXT NOT NULL,
      total_score REAL NOT NULL,
      total_possible REAL NOT NULL DEFAULT 900.0,
      average_score REAL NOT NULL,
      overall_position TEXT NOT NULL,
      best_6_aggregate INTEGER NOT NULL, -- BECE Aggregate (Best 4 Core + Best 2 Electives)
      attendance_present INTEGER NOT NULL,
      attendance_total INTEGER NOT NULL,
      conduct TEXT NOT NULL,
      attitude TEXT NOT NULL,
      interest TEXT NOT NULL,
      class_teacher_remark TEXT NOT NULL,
      headteacher_remark TEXT NOT NULL,
      promoted_to TEXT,
      next_term_begins TEXT NOT NULL,
      fees_status TEXT NOT NULL
    );

    CREATE TABLE school_notices (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      is_read INTEGER DEFAULT 0
    );
  `);

  console.log("Seeding Ghanaian Basic & JHS School Database...");
  const salt = bcrypt.genSaltSync(10);
  const defaultPasswordHash = bcrypt.hashSync("password123", salt);

  // 1. Ghanaian Student Account (Kofi Mensah Boateng - JHS 2 / Basic 8)
  db.run(
    `INSERT INTO users (
      id, email, username, password_hash, full_name, role,
      student_id, linked_student_id, school_name, current_class,
      gender, academic_year, house_name, class_teacher, headteacher,
      guardian_name, guardian_phone, avatar_initials
    ) VALUES (
      'u_gh_student_1',
      'student@ges.gov.gh',
      'kofi.mensah',
      ?,
      'Kofi Mensah Boateng',
      'student',
      'GES-ACC-2024-JHS-0482',
      NULL,
      'Achimota Model Basic & Junior High School',
      'JHS 2 (Basic 8 - Gold Stream)',
      'Male',
      '2025/2026',
      'Aggrey House (Yellow)',
      'Mr. Emmanuel Kwakye (B.Ed Basic Education)',
      'Mrs. Beatrice Osei-Tutu (M.Ed Educational Admin)',
      'Mr. & Mrs. Kwabena Boateng',
      '+233 24 456 7890',
      'KB'
    )`,
    [defaultPasswordHash]
  );

  // 2. Parent / Guardian Account (Mr. Kwabena Boateng)
  db.run(
    `INSERT INTO users (
      id, email, username, password_hash, full_name, role,
      student_id, linked_student_id, school_name, current_class,
      gender, academic_year, house_name, class_teacher, headteacher,
      guardian_name, guardian_phone, avatar_initials
    ) VALUES (
      'u_gh_parent_1',
      'parent@ges.gov.gh',
      'kwabena.boateng',
      ?,
      'Mr. Kwabena Boateng (Parent Portal)',
      'parent',
      'GES-ACC-2024-JHS-0482',
      'GES-ACC-2024-JHS-0482',
      'Achimota Model Basic & Junior High School',
      'JHS 2 (Basic 8 - Gold Stream)',
      'Male',
      '2025/2026',
      'Aggrey House (Yellow)',
      'Mr. Emmanuel Kwakye (B.Ed Basic Education)',
      'Mrs. Beatrice Osei-Tutu (M.Ed Educational Admin)',
      'Mr. & Mrs. Kwabena Boateng',
      '+233 24 456 7890',
      'KB'
    )`,
    [defaultPasswordHash]
  );

  // Helper for GES Stanine Grade calculation (GES Standard):
  // 80 - 100%: Grade 1 (Excellent)
  // 70 - 79%:  Grade 2 (Very Good)
  // 65 - 69%:  Grade 3 (Good)
  // 60 - 64%:  Grade 4 (Credit)
  // 55 - 59%:  Grade 5 (Credit)
  // 50 - 54%:  Grade 6 (Pass)
  // 45 - 49%:  Grade 7 (Pass)
  // 40 - 44%:  Grade 8 (Weak Pass)
  // 0 - 39%:   Grade 9 (Fail)

  // Seed Term 1, Term 2, and Term 3 Results for Kofi Mensah
  const subjectsTerm3 = [
    {
      code: "ENG-08",
      name: "English Language",
      is_core: 1,
      class_score: 27.5,
      exam_score: 61.0,
      total: 88.5,
      grade: 1,
      remark: "1 - Excellent",
      pos: "2nd / 45",
      highest: 92.0,
      lowest: 41.0,
      avg: 67.2,
      teacher: "Excellent essay composition, vocabulary, and grammar command.",
    },
    {
      code: "MTH-08",
      name: "Mathematics",
      is_core: 1,
      class_score: 28.0,
      exam_score: 64.0,
      total: 92.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "1st / 45",
      highest: 92.0,
      lowest: 35.0,
      avg: 62.5,
      teacher: "Top mark in class! Superb grasp of algebraic expressions and geometry.",
    },
    {
      code: "SCI-08",
      name: "Integrated Science",
      is_core: 1,
      class_score: 26.0,
      exam_score: 59.0,
      total: 85.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "3rd / 45",
      highest: 91.0,
      lowest: 38.0,
      avg: 64.8,
      teacher: "Very good understanding of scientific investigations and ecology.",
    },
    {
      code: "SOC-08",
      name: "Social Studies",
      is_core: 1,
      class_score: 25.0,
      exam_score: 56.0,
      total: 81.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "4th / 45",
      highest: 89.0,
      lowest: 44.0,
      avg: 66.0,
      teacher: "Knowledgeable in Ghanaian governance, heritage, and environmental issues.",
    },
    {
      code: "ICT-08",
      name: "Computing (ICT)",
      is_core: 0,
      class_score: 29.0,
      exam_score: 66.0,
      total: 95.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "1st / 45",
      highest: 95.0,
      lowest: 40.0,
      avg: 68.3,
      teacher: "Outstanding practical skills in computer programming and spreadsheet design.",
    },
    {
      code: "RME-08",
      name: "Religious & Moral Education (R.M.E)",
      is_core: 0,
      class_score: 26.5,
      exam_score: 58.5,
      total: 85.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "3rd / 45",
      highest: 90.0,
      lowest: 48.0,
      avg: 70.1,
      teacher: "Demonstrates deep moral principles and understanding of Ghanaian religions.",
    },
    {
      code: "TWI-08",
      name: "Ghanaian Language (Asante Twi)",
      is_core: 0,
      class_score: 24.0,
      exam_score: 54.0,
      total: 78.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "6th / 45",
      highest: 88.0,
      lowest: 42.0,
      avg: 63.4,
      teacher: "Good oral proficiency and cultural customs knowledge; practice proverbs.",
    },
    {
      code: "CAD-08",
      name: "Creative Arts and Design",
      is_core: 0,
      class_score: 27.0,
      exam_score: 59.0,
      total: 86.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "2nd / 45",
      highest: 90.0,
      lowest: 46.0,
      avg: 69.0,
      teacher: "Very creative drawings and visual communication design projects.",
    },
    {
      code: "BDT-08",
      name: "Career Technology (BDT / Pre-Tech)",
      is_core: 0,
      class_score: 25.5,
      exam_score: 54.5,
      total: 80.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "5th / 45",
      highest: 87.0,
      lowest: 39.0,
      avg: 61.8,
      teacher: "Skilled in technical drawing, wood/metal work safety and tools.",
    },
    {
      code: "FRE-08",
      name: "French Language",
      is_core: 0,
      class_score: 23.0,
      exam_score: 49.0,
      total: 72.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "8th / 45",
      highest: 86.0,
      lowest: 30.0,
      avg: 58.2,
      teacher: "Good effort in French dialogue and verb conjugation.",
    },
  ];

  const subjectsTerm2 = [
    {
      code: "ENG-08",
      name: "English Language",
      is_core: 1,
      class_score: 26.0,
      exam_score: 58.0,
      total: 84.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "3rd / 45",
      highest: 90.0,
      lowest: 39.0,
      avg: 65.0,
      teacher: "Very good reading and comprehension skills.",
    },
    {
      code: "MTH-08",
      name: "Mathematics",
      is_core: 1,
      class_score: 27.0,
      exam_score: 61.0,
      total: 88.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "2nd / 45",
      highest: 91.0,
      lowest: 33.0,
      avg: 60.1,
      teacher: "Strong problem solving in ratios, percentages and business math.",
    },
    {
      code: "SCI-08",
      name: "Integrated Science",
      is_core: 1,
      class_score: 25.0,
      exam_score: 57.0,
      total: 82.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "4th / 45",
      highest: 89.0,
      lowest: 36.0,
      avg: 63.5,
      teacher: "Good laboratory performance in basic physics and chemistry.",
    },
    {
      code: "SOC-08",
      name: "Social Studies",
      is_core: 1,
      class_score: 24.5,
      exam_score: 53.5,
      total: 78.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "5th / 45",
      highest: 87.0,
      lowest: 40.0,
      avg: 64.2,
      teacher: "Well-informed on nation building and community development.",
    },
    {
      code: "ICT-08",
      name: "Computing (ICT)",
      is_core: 0,
      class_score: 28.0,
      exam_score: 63.0,
      total: 91.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "1st / 45",
      highest: 91.0,
      lowest: 38.0,
      avg: 66.0,
      teacher: "Excellent internet research and computer hardware identification.",
    },
    {
      code: "RME-08",
      name: "Religious & Moral Education (R.M.E)",
      is_core: 0,
      class_score: 26.0,
      exam_score: 56.0,
      total: 82.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "3rd / 45",
      highest: 88.0,
      lowest: 45.0,
      avg: 68.0,
      teacher: "Active participation during moral and ethical debates.",
    },
    {
      code: "TWI-08",
      name: "Ghanaian Language (Asante Twi)",
      is_core: 0,
      class_score: 23.0,
      exam_score: 51.0,
      total: 74.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "7th / 45",
      highest: 86.0,
      lowest: 40.0,
      avg: 61.5,
      teacher: "Improves in Twi grammar and orthography.",
    },
    {
      code: "CAD-08",
      name: "Creative Arts and Design",
      is_core: 0,
      class_score: 26.0,
      exam_score: 56.0,
      total: 82.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "3rd / 45",
      highest: 88.0,
      lowest: 42.0,
      avg: 66.5,
      teacher: "Neat craftsmanship in paper folding and textile patterns.",
    },
    {
      code: "BDT-08",
      name: "Career Technology (BDT / Pre-Tech)",
      is_core: 0,
      class_score: 24.0,
      exam_score: 52.0,
      total: 76.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "6th / 45",
      highest: 85.0,
      lowest: 37.0,
      avg: 59.0,
      teacher: "Good understanding of building materials and tools.",
    },
    {
      code: "FRE-08",
      name: "French Language",
      is_core: 0,
      class_score: 21.0,
      exam_score: 47.0,
      total: 68.0,
      grade: 3,
      remark: "3 - Good",
      pos: "10th / 45",
      highest: 84.0,
      lowest: 28.0,
      avg: 55.0,
      teacher: "Needs regular listening and translation drills.",
    },
  ];

  const subjectsTerm1 = [
    {
      code: "ENG-08",
      name: "English Language",
      is_core: 1,
      class_score: 25.0,
      exam_score: 56.0,
      total: 81.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "4th / 45",
      highest: 88.0,
      lowest: 38.0,
      avg: 63.8,
      teacher: "Good grammar foundation and active class contribution.",
    },
    {
      code: "MTH-08",
      name: "Mathematics",
      is_core: 1,
      class_score: 26.0,
      exam_score: 59.0,
      total: 85.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "3rd / 45",
      highest: 90.0,
      lowest: 31.0,
      avg: 58.5,
      teacher: "Mastered operations on sets, integers, and fractions.",
    },
    {
      code: "SCI-08",
      name: "Integrated Science",
      is_core: 1,
      class_score: 24.0,
      exam_score: 55.0,
      total: 79.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "5th / 45",
      highest: 87.0,
      lowest: 35.0,
      avg: 61.2,
      teacher: "Good grasp of plant reproduction and animal cells.",
    },
    {
      code: "SOC-08",
      name: "Social Studies",
      is_core: 1,
      class_score: 24.0,
      exam_score: 52.0,
      total: 76.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "6th / 45",
      highest: 86.0,
      lowest: 39.0,
      avg: 62.0,
      teacher: "Keen interest in Ghanaian history and ethnic groups.",
    },
    {
      code: "ICT-08",
      name: "Computing (ICT)",
      is_core: 0,
      class_score: 27.0,
      exam_score: 61.0,
      total: 88.0,
      grade: 1,
      remark: "1 - Excellent",
      pos: "2nd / 45",
      highest: 89.0,
      lowest: 35.0,
      avg: 64.0,
      teacher: "Quick learner on typing, word processing, and file handling.",
    },
    {
      code: "RME-08",
      name: "Religious & Moral Education (R.M.E)",
      is_core: 0,
      class_score: 25.0,
      exam_score: 54.0,
      total: 79.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "4th / 45",
      highest: 86.0,
      lowest: 42.0,
      avg: 65.5,
      teacher: "Respectful and displays high moral upbringing.",
    },
    {
      code: "TWI-08",
      name: "Ghanaian Language (Asante Twi)",
      is_core: 0,
      class_score: 22.0,
      exam_score: 49.0,
      total: 71.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "8th / 45",
      highest: 84.0,
      lowest: 38.0,
      avg: 59.0,
      teacher: "Encouraged to read more Twi storybooks.",
    },
    {
      code: "CAD-08",
      name: "Creative Arts and Design",
      is_core: 0,
      class_score: 25.0,
      exam_score: 53.0,
      total: 78.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "4th / 45",
      highest: 86.0,
      lowest: 40.0,
      avg: 64.0,
      teacher: "Good color mixing and lettering designs.",
    },
    {
      code: "BDT-08",
      name: "Career Technology (BDT / Pre-Tech)",
      is_core: 0,
      class_score: 23.0,
      exam_score: 50.0,
      total: 73.0,
      grade: 2,
      remark: "2 - Very Good",
      pos: "7th / 45",
      highest: 83.0,
      lowest: 35.0,
      avg: 57.5,
      teacher: "Shows interest in technical measurements.",
    },
    {
      code: "FRE-08",
      name: "French Language",
      is_core: 0,
      class_score: 20.0,
      exam_score: 45.0,
      total: 65.0,
      grade: 3,
      remark: "3 - Good",
      pos: "12th / 45",
      highest: 82.0,
      lowest: 25.0,
      avg: 52.0,
      teacher: "Participates in oral French greetings and counting.",
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO subject_results (
      id, student_id, academic_year, term_number, subject_code,
      subject_name, is_core, class_score_30, exam_score_70,
      total_score_100, ges_grade, grade_remark, subject_position,
      class_highest_mark, class_lowest_mark, class_average_mark, teacher_remarks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Insert Term 3
  subjectsTerm3.forEach((s, idx) => {
    stmt.run([
      `sr_t3_${idx + 1}`,
      "GES-ACC-2024-JHS-0482",
      "2025/2026",
      3,
      s.code,
      s.name,
      s.is_core,
      s.class_score,
      s.exam_score,
      s.total,
      s.grade,
      s.remark,
      s.pos,
      s.highest,
      s.lowest,
      s.avg,
      s.teacher,
    ]);
  });

  // Insert Term 2
  subjectsTerm2.forEach((s, idx) => {
    stmt.run([
      `sr_t2_${idx + 1}`,
      "GES-ACC-2024-JHS-0482",
      "2025/2026",
      2,
      s.code,
      s.name,
      s.is_core,
      s.class_score,
      s.exam_score,
      s.total,
      s.grade,
      s.remark,
      s.pos,
      s.highest,
      s.lowest,
      s.avg,
      s.teacher,
    ]);
  });

  // Insert Term 1
  subjectsTerm1.forEach((s, idx) => {
    stmt.run([
      `sr_t1_${idx + 1}`,
      "GES-ACC-2024-JHS-0482",
      "2025/2026",
      1,
      s.code,
      s.name,
      s.is_core,
      s.class_score,
      s.exam_score,
      s.total,
      s.grade,
      s.remark,
      s.pos,
      s.highest,
      s.lowest,
      s.avg,
      s.teacher,
    ]);
  });
  stmt.free();

  // Term Summaries (Promotional & Terminal Reports)
  const summaries = [
    {
      id: "ts_3",
      student_id: "GES-ACC-2024-JHS-0482",
      academic_year: "2025/2026",
      term_number: 3,
      term_title: "Term 3 (Promotional / Trinity Term)",
      total_score: 842.5,
      total_possible: 1000.0,
      average_score: 84.3,
      overall_position: "2nd out of 45 pupils",
      best_6_aggregate: 6, // 4 Core 1s (Eng, Math, Sci, Soc) + 2 Best Electives (ICT: 1, CAD/RME: 1) = Aggregate 6 (Best Possible in Ghana BECE!)
      attendance_present: 64,
      attendance_total: 65,
      conduct: "Very disciplined, obedient, and respectful to staff and peers.",
      attitude: "Enthusiastic and shows excellent leadership in class discussions.",
      interest: "Science & Robotics Club, School Debate Team, and Football.",
      class_teacher_remark: "An exceptionally brilliant, diligent, and well-mannered pupil. Promoted to JHS 3 (Basic 9).",
      headteacher_remark: "Outstanding terminal achievement. Keep up this stellar performance for the upcoming BECE examination.",
      promoted_to: "JHS 3 (Basic 9 - Final Year BECE Class)",
      next_term_begins: "Tuesday, 8th September, 2026",
      fees_status: "Paid in Full (GH₵ 0.00 Outstanding)",
    },
    {
      id: "ts_2",
      student_id: "GES-ACC-2024-JHS-0482",
      academic_year: "2025/2026",
      term_number: 2,
      term_title: "Term 2 (Lent Term)",
      total_score: 808.0,
      total_possible: 1000.0,
      average_score: 80.8,
      overall_position: "3rd out of 45 pupils",
      best_6_aggregate: 7, // 4 Core (1,1,1,2=5) + 2 Best Electives (1,1=2) = Aggregate 7
      attendance_present: 62,
      attendance_total: 65,
      conduct: "Exemplary conduct and punctuality.",
      attitude: "Very serious with studies and completes all class homework.",
      interest: "Computing lab activities and mathematics competitions.",
      class_teacher_remark: "Very good term results. Maintain the consistency in Twi and French.",
      headteacher_remark: "Commendable academic effort. Well done.",
      promoted_to: null,
      next_term_begins: "Tuesday, 5th May, 2026",
      fees_status: "Paid in Full",
    },
    {
      id: "ts_1",
      student_id: "GES-ACC-2024-JHS-0482",
      academic_year: "2025/2026",
      term_number: 1,
      term_title: "Term 1 (Michaelmas Term)",
      total_score: 776.0,
      total_possible: 1000.0,
      average_score: 77.6,
      overall_position: "4th out of 45 pupils",
      best_6_aggregate: 9, // 4 Core (1,1,2,2=6) + 2 Best Electives (1,2=3) = Aggregate 9
      attendance_present: 63,
      attendance_total: 65,
      conduct: "Good and obedient student.",
      attitude: "Shows steady commitment to classroom tasks.",
      interest: "Reading and sports.",
      class_teacher_remark: "Good start to the JHS 2 academic year. Continue working hard.",
      headteacher_remark: "Satisfactory performance with great potential for higher marks.",
      promoted_to: null,
      next_term_begins: "Tuesday, 13th January, 2026",
      fees_status: "Paid in Full",
    },
  ];

  const sumStmt = db.prepare(`
    INSERT INTO term_summaries (
      id, student_id, academic_year, term_number, term_title,
      total_score, total_possible, average_score, overall_position,
      best_6_aggregate, attendance_present, attendance_total,
      conduct, attitude, interest, class_teacher_remark,
      headteacher_remark, promoted_to, next_term_begins, fees_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const sum of summaries) {
    sumStmt.run([
      sum.id,
      sum.student_id,
      sum.academic_year,
      sum.term_number,
      sum.term_title,
      sum.total_score,
      sum.total_possible,
      sum.average_score,
      sum.overall_position,
      sum.best_6_aggregate,
      sum.attendance_present,
      sum.attendance_total,
      sum.conduct,
      sum.attitude,
      sum.interest,
      sum.class_teacher_remark,
      sum.headteacher_remark,
      sum.promoted_to,
      sum.next_term_begins,
      sum.fees_status,
    ]);
  }
  sumStmt.free();

  // School Notices (Ghanaian context: PTA Meetings, BECE Mock Exams, School Fees, Speech & Prize Giving Day)
  const notices = [
    {
      id: "sn_1",
      student_id: "GES-ACC-2024-JHS-0482",
      title: "Promotional Terminal Report Cards Published (Term 3)",
      message: "The 2025/2026 Academic Year Term 3 Promotional results have been signed by the Headteacher. Promotion to JHS 3 confirmed!",
      date: "2026-07-24",
      type: "terminal_report",
    },
    {
      id: "sn_2",
      student_id: "GES-ACC-2024-JHS-0482",
      title: "PTA General Meeting & Speech & Prize-Giving Day",
      message: "Parent-Teacher Association (PTA) meeting and Annual Speech Day scheduled for Friday, 28th August 2026 at the School Assembly Hall.",
      date: "2026-08-01",
      type: "school_notice",
    },
    {
      id: "sn_3",
      student_id: "GES-ACC-2024-JHS-0482",
      title: "Next Term Resumption & BECE Registration Briefing",
      message: "School re-opens for the 2026/2027 Academic Year (Term 1 - JHS 3 Final Year) on Tuesday, 8th September, 2026. All JHS 3 candidates must attend the WAEC BECE briefing.",
      date: "2026-08-15",
      type: "reopening_notice",
    },
  ];

  const notStmt = db.prepare(`
    INSERT INTO school_notices (id, student_id, title, message, date, type, is_read)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `);
  for (const n of notices) {
    notStmt.run([n.id, n.student_id, n.title, n.message, n.date, n.type]);
  }
  notStmt.free();
  console.log("Ghanaian Basic & JHS School database seeded successfully.");
}
