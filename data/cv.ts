// Your CV (/cv and /cv.docx), as written in "MACAPANAS, REXTHER T. (BSCS OJT).pdf". The photo
// is site.headshot, the same one as the resume.

export const cv = {
  name: "Rexther Torres Macapanas",
  phone: "09368250415",
  email: "rexthermacapanas20@gmail.com",
  address: "Caraycaray, Naval, Biliran",
  objective:
    "A graduating BSCS student seeking an OJT internship where I can apply my academic knowledge to real-world projects, strengthen my computer science skills, and grow professionally in a collaborative environment.",
  // Age is worked out from this on every build, so it never goes out of date.
  birthday: "2005-08-20",
  personal: [
    { term: "Sex", detail: "Male" },
    { term: "Civil Status", detail: "Single" },
    { term: "Weight", detail: "54kg" },
    { term: "Height", detail: "162 cm" },
    { term: "Citizenship", detail: "Filipino" },
    { term: "Religion", detail: "Roman Catholic" },
  ],
  skills: [
    { name: "Basic Networking" },
    { name: "AI Literacy and Responsible Use" },
    { name: "Teamwork and Collaboration" },
    { name: "Time Management" },
    { name: "Adaptability" },
    { name: "Fast Learning" },
    { name: "Problem-Solving and Analytical Thinking" },
    {
      name: "Mobile and Web Application Development",
      detail: "(e.g. Flutter, Android Studio, HTML/CSS, JavaScript, PHP, etc.)",
    },
  ],
  certifications: [
    {
      title: "Networking Basics",
      detail: "Cisco Networking Academy | Issued May 13, 2026",
    },
    {
      title: "Introduction to AI Literacy and Responsible Use (Micro-credential)",
      detail:
        "Mapúa University, CHED ACHIEVE, in collaboration with Arizona State University | Issued September 14, 2026",
    },
  ],
  education: [
    {
      level: "Primary Education",
      schools: [
        { school: "Caibaan Elementary School", years: "2011-2013", place: "Caibaan, Tacloban" },
        {
          school: "Caraycaray Central School",
          years: "2013-2017",
          place: "Caraycaray, Naval, Biliran",
        },
      ],
    },
    {
      level: "Secondary Education",
      schools: [
        {
          school: "Naval School of Fisheries",
          years: "2017-2023",
          place: "Caraycaray, Naval, Biliran",
        },
      ],
    },
    {
      level: "Tertiary Education",
      schools: [
        {
          school: "Biliran Province State University",
          degree: "Bachelor of Science in Computer Science",
          place: "P. Inocentes Street Naval, Biliran",
          years: "2023-Present",
        },
      ],
    },
  ] as {
    level: string;
    schools: { school: string; degree?: string; place: string; years: string }[];
  }[],
  certification:
    "I hereby certify that the above information is true and correct to the best of my knowledge.",
};

/** Age in whole years today (in Philippine time), from the birthday above. */
export function cvAge(today = new Date()) {
  const [y, m, d] = cv.birthday.split("-").map(Number);
  const ph = new Date(today.getTime() + 8 * 3600 * 1000);
  const age = ph.getUTCFullYear() - y;
  const before = ph.getUTCMonth() + 1 < m || (ph.getUTCMonth() + 1 === m && ph.getUTCDate() < d);
  return before ? age - 1 : age;
}

/** "August 20, 2005" */
export function cvBirthday() {
  return new Date(`${cv.birthday}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Age, sex and birthday first, as on the paper CV, then the rest. */
export function cvPersonalInfo() {
  return [
    { term: "Age", detail: String(cvAge()) },
    cv.personal[0],
    { term: "Birthday", detail: cvBirthday() },
    ...cv.personal.slice(1),
  ];
}

/** Every school, newest first, for the resume: "2023-Present" reads "2023 – Present". */
export function cvSchools() {
  return cv.education
    .flatMap((e) => e.schools.map((s) => ({ ...s, degree: s.degree ?? e.level })))
    .reverse()
    .map((s) => ({ ...s, years: s.years.replace("-", " – ") }));
}

/** Certifications split into title, issuer and date, from "Issuer | Issued May 13, 2026". */
export function cvCertifications() {
  return cv.certifications.map((c) => {
    const [issuer, issued = ""] = c.detail.split(" | ");
    return { title: c.title, issuer, date: issued.replace(/^Issued /, "") };
  });
}
