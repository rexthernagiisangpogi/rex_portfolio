// Certificates and awards on the home page and resume. `image` is a preview in
// public/images/certificates/; `href` opens the full certificate.
export type Certificate = {
  kind: "Course" | "Certification" | "Micro-credential" | "Workshop" | "Award" | "Seminar";
  title: string;
  issuer: string;
  date: string; // "2026-09-14"
  description: string;
  image?: string;
  href?: string;
};

export const certificates: Certificate[] = [
  {
    kind: "Micro-credential",
    title: "Introduction to AI Literacy and Responsible Use",
    issuer: "CHED ACHIEVE and Mapúa University",
    date: "2026-09-14",
    description: "How AI tools work, where they fail, and how to use them responsibly.",
    image: "/images/certificates/ai-literacy-responsible-use.png",
    href: "/certificates/ai-literacy-responsible-use.pdf",
  },
  {
    kind: "Course",
    title: "Networking Basics",
    issuer: "Cisco Networking Academy",
    date: "2026-05-13",
    description:
      "Network types, IPv4 and IPv6 addressing, routing, and setting up a secure wireless network.",
    image: "/images/certificates/cisco-networking-basics.png",
    href: "/certificates/cisco-networking-basics.pdf",
  },
];

// One line under the list. Set to null to hide it.
export const learningNext: string | null = null;
