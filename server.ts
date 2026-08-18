import express, { Request, Response, NextFunction } from "express";
import path from "path";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";
import { getDb, saveDb } from "./server/db";

const JWT_SECRET = process.env.JWT_SECRET || "ges-ghana-school-portal-secret-2026";
const PORT = 3000;

interface AuthTokenPayload {
  userId: string;
  email: string;
  username: string;
  role: "student" | "parent";
  studentId: string;
}

export interface AuthRequest extends Request {
  user?: AuthTokenPayload;
}

async function startServer() {
  const app = express();

  app.use(express.json());
  app.use(cookieParser());

  // Authentication Middleware
  const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
      req.user = decoded;
      next();
    } catch {
      return res.status(401).json({ error: "Invalid or expired session token" });
    }
  };

  // -------------------------------------------------------------
  // AUTH ROUTES (Ghanaian Basic / JHS Portal)
  // -------------------------------------------------------------

  // POST /api/auth/login
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { identifier, password } = req.body;
      if (!identifier || !password) {
        return res.status(400).json({ error: "Please enter your Student Index No. / Username / Email and Password" });
      }

      const db = await getDb();
      const cleanIdent = identifier.trim().toLowerCase();

      const stmt = db.prepare(`
        SELECT id, email, username, password_hash, full_name, role,
               student_id, linked_student_id, school_name, current_class,
               gender, academic_year, house_name, class_teacher, headteacher,
               guardian_name, guardian_phone, avatar_initials
        FROM users
        WHERE LOWER(email) = ? OR LOWER(username) = ? OR LOWER(student_id) = ?
      `);
      stmt.bind([cleanIdent, cleanIdent, cleanIdent]);

      let userFound: any = null;
      if (stmt.step()) {
        userFound = stmt.getAsObject();
      }
      stmt.free();

      if (!userFound) {
        return res.status(401).json({ error: "Invalid credentials. Please verify your Index Number / Username / Email and Password." });
      }

      const isPasswordValid = bcrypt.compareSync(password, userFound.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: "Invalid credentials. Please verify your Index Number / Username / Email and Password." });
      }

      const payload: AuthTokenPayload = {
        userId: userFound.id,
        email: userFound.email,
        username: userFound.username,
        role: userFound.role,
        studentId: userFound.student_id,
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const { password_hash, ...userProfile } = userFound;
      return res.json({
        success: true,
        token,
        user: userProfile,
      });
    } catch (err: any) {
      console.error("Login error:", err);
      return res.status(500).json({ error: "Internal server error during authentication" });
    }
  });

  // POST /api/auth/demo-login (1-Click Test for Ghanaian Pupil or Parent)
  app.post("/api/auth/demo-login", async (req: Request, res: Response) => {
    try {
      const { role } = req.body;
      const targetRole = role === "parent" ? "parent" : "student";

      const db = await getDb();
      const stmt = db.prepare(`
        SELECT id, email, username, full_name, role,
               student_id, linked_student_id, school_name, current_class,
               gender, academic_year, house_name, class_teacher, headteacher,
               guardian_name, guardian_phone, avatar_initials
        FROM users
        WHERE role = ?
        LIMIT 1
      `);
      stmt.bind([targetRole]);

      let userFound: any = null;
      if (stmt.step()) {
        userFound = stmt.getAsObject();
      }
      stmt.free();

      if (!userFound) {
        return res.status(404).json({ error: "Demo user not found in SQLite database" });
      }

      const payload: AuthTokenPayload = {
        userId: userFound.id,
        email: userFound.email,
        username: userFound.username,
        role: userFound.role,
        studentId: userFound.student_id,
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({
        success: true,
        token,
        user: userFound,
      });
    } catch (err: any) {
      console.error("Demo login error:", err);
      return res.status(500).json({ error: "Failed to authenticate demo user" });
    }
  });

  // GET /api/auth/me
  app.get("/api/auth/me", authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const db = await getDb();
      const stmt = db.prepare(`
        SELECT id, email, username, full_name, role,
               student_id, linked_student_id, school_name, current_class,
               gender, academic_year, house_name, class_teacher, headteacher,
               guardian_name, guardian_phone, avatar_initials
        FROM users
        WHERE id = ?
      `);
      stmt.bind([req.user!.userId]);

      let userFound: any = null;
      if (stmt.step()) {
        userFound = stmt.getAsObject();
      }
      stmt.free();

      if (!userFound) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json({ user: userFound });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to retrieve user profile" });
    }
  });

  // POST /api/auth/logout
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    res.clearCookie("token");
    res.json({ success: true, message: "Logged out successfully" });
  });

  // -------------------------------------------------------------
  // RESULTS & ACADEMIC PROGRESS ROUTES (Ghanaian GES System)
  // -------------------------------------------------------------

  // GET /api/portal/overview
  app.get("/api/portal/overview", authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const db = await getDb();
      const studentId = req.user!.studentId;

      // 1. Fetch Pupil & School Profile
      const uStmt = db.prepare(`
        SELECT full_name, student_id, school_name, current_class, gender,
               academic_year, house_name, class_teacher, headteacher,
               guardian_name, guardian_phone, avatar_initials
        FROM users
        WHERE student_id = ? AND role = 'student'
        LIMIT 1
      `);
      uStmt.bind([studentId]);
      let studentInfo: any = null;
      if (uStmt.step()) {
        studentInfo = uStmt.getAsObject();
      }
      uStmt.free();

      // 2. Fetch Latest Term Summary (Term 3)
      const sumStmt = db.prepare(`
        SELECT * FROM term_summaries
        WHERE student_id = ?
        ORDER BY term_number DESC
        LIMIT 1
      `);
      sumStmt.bind([studentId]);
      let latestTermSummary: any = null;
      if (sumStmt.step()) {
        latestTermSummary = sumStmt.getAsObject();
      }
      sumStmt.free();

      // 3. Fetch All Subject Results for Statistics
      const resStmt = db.prepare(`
        SELECT * FROM subject_results
        WHERE student_id = ?
        ORDER BY term_number DESC, is_core DESC, subject_name ASC
      `);
      resStmt.bind([studentId]);
      const allResults: any[] = [];
      while (resStmt.step()) {
        allResults.push(resStmt.getAsObject());
      }
      resStmt.free();

      // Filter Term 3 results for current term stats
      const term3Results = allResults.filter((r) => r.term_number === 3);
      const grade1Count = term3Results.filter((r) => r.ges_grade === 1).length;
      const grade2Count = term3Results.filter((r) => r.ges_grade === 2).length;
      const totalSubjects = term3Results.length;

      return res.json({
        studentInfo,
        latestTermSummary,
        stats: {
          currentClass: studentInfo?.current_class,
          academicYear: studentInfo?.academic_year,
          overallPosition: latestTermSummary?.overall_position || "2nd / 45",
          overallRank: latestTermSummary?.overall_position || "2nd / 45",
          averageScore: latestTermSummary?.average_score ? `${latestTermSummary.average_score}%` : "84.3%",
          cumulativeAverage: Number(latestTermSummary?.average_score) || 84.3,
          totalScore: latestTermSummary?.total_score || 842.5,
          totalPossible: latestTermSummary?.total_possible || 1000.0,
          best6Aggregate: latestTermSummary?.best_6_aggregate || 6, // Best possible BECE aggregate!
          beceAggregateCategory: (latestTermSummary?.best_6_aggregate || 6) <= 9 ? "Grade 1 Distinction (Grade A+)" : "Credit Pass",
          attendancePresent: latestTermSummary?.attendance_present || 64,
          attendanceTotal: latestTermSummary?.attendance_total || 65,
          attendanceRate: "98.5%",
          promotedTo: latestTermSummary?.promoted_to || "JHS 3 (Basic 9 - Final Year BECE Class)",
          grade1Count,
          totalDistinctions: grade1Count,
          grade2Count,
          totalSubjects,
          feesStatus: latestTermSummary?.fees_status || "Paid in Full",
          nextTermBegins: latestTermSummary?.next_term_begins || "Tuesday, 8th September, 2026",
        },
      });
    } catch (err: any) {
      console.error("Overview error:", err);
      return res.status(500).json({ error: "Failed to load academic overview" });
    }
  });

  // GET /api/portal/terms
  app.get("/api/portal/terms", authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const db = await getDb();
      const studentId = req.user!.studentId;

      // Fetch all terms summaries
      const sumStmt = db.prepare(`
        SELECT * FROM term_summaries
        WHERE student_id = ?
        ORDER BY term_number ASC
      `);
      sumStmt.bind([studentId]);
      const summaries: any[] = [];
      while (sumStmt.step()) {
        summaries.push(sumStmt.getAsObject());
      }
      sumStmt.free();

      // Fetch all subject records
      const cStmt = db.prepare(`
        SELECT * FROM subject_results
        WHERE student_id = ?
        ORDER BY term_number ASC, is_core DESC, total_score_100 DESC
      `);
      cStmt.bind([studentId]);
      const rawResults: any[] = [];
      while (cStmt.step()) {
        rawResults.push(cStmt.getAsObject());
      }
      cStmt.free();

      const termsList = [1, 2, 3].map((termNum) => {
        const termSummary = summaries.find((s) => s.term_number === termNum);
        const subjects = rawResults.filter((r) => r.term_number === termNum);

        return {
          termNumber: termNum,
          title: termSummary?.term_title || `Term ${termNum}`,
          academicYear: termSummary?.academic_year || "2025/2026",
          subjects,
          totalScore: termSummary?.total_score || 0,
          totalPossible: termSummary?.total_possible || 1000,
          averageScore: termSummary?.average_score || 0,
          overallPosition: termSummary?.overall_position || "",
          best6Aggregate: termSummary?.best_6_aggregate || 6,
          attendancePresent: termSummary?.attendance_present || 0,
          attendanceTotal: termSummary?.attendance_total || 65,
          conduct: termSummary?.conduct || "Good",
          attitude: termSummary?.attitude || "Diligent",
          interest: termSummary?.interest || "Reading and Sports",
          classTeacherRemark: termSummary?.class_teacher_remark || "",
          headteacherRemark: termSummary?.headteacher_remark || "",
          promotedTo: termSummary?.promoted_to || null,
          nextTermBegins: termSummary?.next_term_begins || "Tuesday, 8th September, 2026",
          feesStatus: termSummary?.fees_status || "Paid in Full",
        };
      });

      return res.json({ terms: termsList });
    } catch (err: any) {
      console.error("Terms error:", err);
      return res.status(500).json({ error: "Failed to fetch term results" });
    }
  });

  // GET /api/portal/notices
  app.get("/api/portal/notices", authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const db = await getDb();
      const studentId = req.user!.studentId;

      const nStmt = db.prepare(`
        SELECT * FROM school_notices
        WHERE student_id = ?
        ORDER BY date DESC
      `);
      nStmt.bind([studentId]);

      const notices: any[] = [];
      while (nStmt.step()) {
        notices.push(nStmt.getAsObject());
      }
      nStmt.free();

      return res.json({ notices });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to fetch school notices" });
    }
  });

  // POST /api/portal/pta-inquiry
  app.post("/api/portal/pta-inquiry", authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const { subjectId, recipient, inquiryType, message } = req.body;
      const db = await getDb();
      const studentId = req.user!.studentId;

      const noticeId = `notif_${Date.now()}`;
      const title = `Message to ${recipient || "Class Teacher"} (${inquiryType || "Academic Inquiry"})`;
      const noteMessage = `Your message regarding ${subjectId ? `Subject ${subjectId}` : "Terminal Assessment"} has been submitted to ${recipient}. The school will respond via SMS / Portal.`;
      const today = new Date().toISOString().split("T")[0];

      db.run(
        `INSERT INTO school_notices (id, student_id, title, message, date, type, is_read)
         VALUES (?, ?, ?, ?, ?, 'parent_inquiry', 0)`,
        [noticeId, studentId, title, noteMessage, today]
      );
      saveDb();

      return res.json({ success: true, message: "Message dispatched to the school administration." });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to send inquiry" });
    }
  });

  // GET /api/portal/report-card/:term
  app.get("/api/portal/report-card/:term", authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const termNumber = parseInt(req.params.term, 10) || 3;
      const db = await getDb();
      const studentId = req.user!.studentId;

      // 1. Student Bio
      const uStmt = db.prepare(`
        SELECT full_name, student_id, school_name, current_class, gender,
               academic_year, house_name, class_teacher, headteacher,
               guardian_name, guardian_phone
        FROM users
        WHERE student_id = ? AND role = 'student'
        LIMIT 1
      `);
      uStmt.bind([studentId]);
      let studentInfo: any = null;
      if (uStmt.step()) {
        studentInfo = uStmt.getAsObject();
      }
      uStmt.free();

      // 2. Summary for this Term
      const sumStmt = db.prepare(`
        SELECT * FROM term_summaries
        WHERE student_id = ? AND term_number = ?
        LIMIT 1
      `);
      sumStmt.bind([studentId, termNumber]);
      let termSummary: any = null;
      if (sumStmt.step()) {
        termSummary = sumStmt.getAsObject();
      }
      sumStmt.free();

      // 3. Subjects for this Term
      const sStmt = db.prepare(`
        SELECT * FROM subject_results
        WHERE student_id = ? AND term_number = ?
        ORDER BY is_core DESC, total_score_100 DESC
      `);
      sStmt.bind([studentId, termNumber]);
      const subjects: any[] = [];
      while (sStmt.step()) {
        subjects.push(sStmt.getAsObject());
      }
      sStmt.free();

      return res.json({
        educationSystem: "Ghana Education Service (GES) Basic & Junior High School System",
        curriculum: "NaCCA Standard-Based Curriculum (SBA + End of Term Assessment)",
        schoolName: studentInfo?.school_name || "Achimota Model Basic & JHS, Accra",
        student: studentInfo,
        summary: termSummary,
        subjects,
        gradingScale: [
          { grade: 1, range: "80 - 100%", stanine: "STANINE 1", remark: "Excellent" },
          { grade: 2, range: "70 - 79%", stanine: "STANINE 2", remark: "Very Good" },
          { grade: 3, range: "65 - 69%", stanine: "STANINE 3", remark: "Good" },
          { grade: 4, range: "60 - 64%", stanine: "STANINE 4", remark: "Credit" },
          { grade: 5, range: "55 - 59%", stanine: "STANINE 5", remark: "Credit" },
          { grade: 6, range: "50 - 54%", stanine: "STANINE 6", remark: "Pass" },
          { grade: 7, range: "45 - 49%", stanine: "STANINE 7", remark: "Pass" },
          { grade: 8, range: "40 - 44%", stanine: "STANINE 8", remark: "Weak Pass" },
          { grade: 9, range: "0 - 39%", stanine: "STANINE 9", remark: "Fail" },
        ],
        verificationStamp: `GES-REP-${Buffer.from(studentId + "-T" + termNumber).toString("hex").toUpperCase().slice(0, 14)}`,
      });
    } catch (err: any) {
      console.error("Report card error:", err);
      return res.status(500).json({ error: "Failed to generate terminal report card" });
    }
  });

  // -------------------------------------------------------------
  // VITE & STATIC FILES
  // -------------------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ghana Basic & JHS School Portal running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
