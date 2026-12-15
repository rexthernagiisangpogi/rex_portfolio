// "What I can build for you" on the home page. `projects` are case study slugs.
export const services = [
  {
    icon: "layout",
    title: "Mobile apps",
    body: "Android and cross-platform apps, from the first screen to the store listing.",
    points: [
      "Kotlin, React Native or Flutter",
      "Camera, maps and location",
      "Works offline where it matters",
      "Multiple languages",
    ],
    projects: ["senyas", "arnisassess", "toda-go"],
  },
  {
    icon: "zap",
    title: "Computer vision features",
    body: "Apps that understand what the camera sees, on the device.",
    points: [
      "Pose and hand tracking",
      "Gesture and sign recognition",
      "Text recognition from photos",
      "Training data and evaluation",
    ],
    projects: ["senyas", "arnisassess"],
  },
  {
    icon: "layers",
    title: "Backends with Firebase",
    body: "Sign-in, data and notifications that keep your app in sync.",
    points: [
      "Accounts and roles",
      "Firestore with security rules",
      "Push notifications and chat",
      "File and photo storage",
    ],
    projects: ["arnisassess", "toda-go"],
  },
  {
    icon: "pen",
    title: "3D and animation",
    body: "Avatars and visuals that explain more than text can.",
    points: [
      "three.js scenes",
      "Motion captured from video",
      "Rendered videos for apps",
      "Animated splash screens",
    ],
    projects: ["senyas"],
  },
] as const;

/** How a project runs. Numbered because it is a sequence. */
export const processSteps = [
  {
    title: "Talk",
    body: "We go over the problem, who will use the app, and what it needs to do.",
  },
  {
    title: "Plan and design",
    body: "I map out the features and screens. You approve them before any code is written.",
  },
  {
    title: "Build",
    body: "I share progress every week, so you can try the app as it grows and give feedback early.",
  },
  {
    title: "Launch and support",
    body: "I put it online, show you how to use it, and fix any issues that come up after launch.",
  },
] as const;
