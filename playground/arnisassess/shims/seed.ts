/**
 * Sample data for the web demo. Every person here is made up, and the reference poses are
 * sample numbers rather than a real teacher's.
 */
import skills from "@app/assets/data/skills.json";
import {
  addDerivedOverallArea,
  overallScore,
} from "@app/src/features/assessment/logic/assessmentScoring";
import { generateResultText } from "@app/src/features/assessment/logic/resultGenerator";
import { rubricAreas } from "@app/src/features/assessment/logic/rubricEngine";

const DAY = 86_400_000;
const ago = (days: number) => {
  const ms = Date.now() - days * DAY;
  return { seconds: Math.floor(ms / 1000), toMillis: () => ms, toDate: () => new Date(ms) };
};

export const TEACHER = { id: "t-demo", email: "teacher@example.com", name: "Sample Teacher" };
export const STUDENT = { id: "s-1", email: "student@example.com", name: "Ana Sample" };

const SECTIONS = [
  { id: "sec-a", name: "Section Mabini", grade: "9" },
  { id: "sec-b", name: "Section Rizal", grade: "10" },
];
const STUDENTS = [
  { ...STUDENT, section: 0, status: "approved" },
  { id: "s-2", name: "Ben Sample", section: 0, status: "approved" },
  { id: "s-3", name: "Carla Sample", section: 0, status: "approved" },
  { id: "s-4", name: "Dino Sample", section: 0, status: "pending" },
  { id: "s-5", name: "Ella Sample", section: 1, status: "approved" },
  { id: "s-6", name: "Felix Sample", section: 1, status: "leave_requested" },
];

const profile = (id: string, name: string, role: string, grade = "", section = "") => ({
  user_id: id,
  full_name: name,
  role,
  grade,
  section,
  created_at: ago(60),
});

function assessment(student: (typeof STUDENTS)[number], skillId: string, levels: number[], days: number) {
  const skill = skills.find((s) => s.id === skillId)!;
  const scores: Record<string, Record<string, number>> = {};
  let i = 0;
  for (const area of rubricAreas()) {
    if (area.id === "overall" || !skill.relevant_areas.includes(area.name)) continue;
    scores[area.id] = Object.fromEntries(
      area.criteria.map((c) => [c.id, levels[i++ % levels.length]]),
    );
  }
  const final = addDerivedOverallArea(scores as never);
  return {
    student_id: student.id,
    student_name: student.name,
    teacher_id: TEACHER.id,
    teacher_viewer_ids: [TEACHER.id],
    section_id: SECTIONS[student.section].id,
    section_name: SECTIONS[student.section].name,
    source: "teacher_capture",
    skill_id: skill.id,
    skill_name: skill.name,
    type: "image",
    status: "validated",
    generated_scores: final,
    final_scores: final,
    overall_score: overallScore(final),
    ...generateResultText(final),
    teacher_feedback: "",
    created_at: ago(days),
    validated_at: ago(days),
    validated_by: TEACHER.id,
  };
}

// What a correct pose measures for each phase: elbow angles in degrees, the rest as ratios.
const POSES = {
  starting: { leftElbowAngle: 120, rightElbowAngle: 95, footSpacingRatio: 0.85, shoulderHipAlignmentRatio: 0.06 },
  execution: { leftElbowAngle: 110, rightElbowAngle: 160, footSpacingRatio: 1.05, shoulderHipAlignmentRatio: 0.12 },
  final: { leftElbowAngle: 115, rightElbowAngle: 140, footSpacingRatio: 1.0, shoulderHipAlignmentRatio: 0.1 },
  single: { leftElbowAngle: 160, rightElbowAngle: 160, footSpacingRatio: 0.55, shoulderHipAlignmentRatio: 0.06 },
} as const;
const TOLERANCE = { leftElbowAngle: 18, rightElbowAngle: 18, footSpacingRatio: 0.2, shoulderHipAlignmentRatio: 0.12 };

const references = Object.fromEntries(
  skills.flatMap((skill) =>
    skill.phases.map((phase) => {
      const target = POSES[phase as keyof typeof POSES];
      return [
        `${skill.id}-${phase}`,
        {
          skill_id: skill.id,
          phase,
          description: "Sample reference pose",
          image_url: "",
          has_photo: false,
          key_points: target,
          metrics: Object.fromEntries(
            Object.entries(target).map(([k, v]) => [
              k,
              { target: v, tolerance: TOLERANCE[k as keyof typeof TOLERANCE] },
            ]),
          ),
          validated: true,
          validated_by: TEACHER.id,
          validated_at: ago(40),
          teacher_id: TEACHER.id,
        },
      ];
    }),
  ),
);

const [ana, ben, carla, , ella, felix] = STUDENTS;

export const seed: Record<string, Record<string, unknown>> = {
  users: {
    [TEACHER.id]: { name: TEACHER.name, email: TEACHER.email, role: "teacher" },
    [STUDENT.id]: { name: STUDENT.name, email: STUDENT.email, role: "student" },
  },
  profiles: {
    [TEACHER.id]: profile(TEACHER.id, TEACHER.name, "teacher"),
    [STUDENT.id]: profile(STUDENT.id, STUDENT.name, "student", "9", "Section Mabini"),
  },
  sections: Object.fromEntries(
    SECTIONS.map((s) => [
      s.id,
      {
        teacher_id: TEACHER.id,
        teacher_name: TEACHER.name,
        name: s.name,
        grade: s.grade,
        status: "active",
        created_at: ago(50),
      },
    ]),
  ),
  section_enrollments: Object.fromEntries(
    STUDENTS.map((s, i) => [
      s.id,
      {
        student_id: s.id,
        student_name: s.name,
        student_grade: SECTIONS[s.section].grade,
        student_number: `2026-00${i + 1}`,
        teacher_id: TEACHER.id,
        section_id: SECTIONS[s.section].id,
        section_name: SECTIONS[s.section].name,
        status: s.status,
        leave_reason: s.status === "leave_requested" ? "Moving to another section" : "",
        created_at: ago(30 - i),
        updated_at: ago(30 - i),
      },
    ]),
  ),
  reference_images: references,
  assessments: {
    "a-1": assessment(ana, "ready-stance", [4, 3, 4, 3, 4], 1),
    "a-2": assessment(ana, "strike-1", [3, 3, 2, 3, 3], 3),
    "a-3": assessment(ben, "forward-stance", [2, 2, 3, 2, 1], 2),
    "a-4": assessment(carla, "strike-2", [4, 4, 3, 4, 4], 4),
    "a-5": assessment(ella, "triangle-step", [3, 3, 3, 4, 3], 5),
    "a-6": assessment(felix, "basic-blocks", [2, 3, 2, 2, 3], 8),
    "a-7": assessment(ana, "side-step", [2, 2, 3, 2, 2], 9),
  },
};
