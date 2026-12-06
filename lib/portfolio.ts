/*
 * Every word on the site lives in this file.
 *
 * Pictures: put an image in public/images/ and add its path as `src`
 * (for example  photo: "/images/profile.jpg"). Anything without a src
 * shows a placeholder instead.
 *
 * Links: a link set to "" is hidden, so nothing on the site points nowhere.
 */

export type Tone = "aqua" | "pink" | "lime" | "lilac" | "silver" | "navy" | "teal";
export type Link = { label: string; href: string };

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export const PROFILE = {
  name: "Raj Xavier Rozario",
  short: "xavier", // used in the first section: "hi, i'm xavier."
  role: "Software Engineer · IT Support · Data Analyst",
  location: "Sydney, NSW",
  status: "online & open to full-time roles",
  intro:
    "Master of IT with Distinction from the UOW. I've built Django APIs and React dashboards, co-authored three deep learning papers, and developed various web and mobile apps.",
  photo: "/images/profile.jpg", // shown in the hero polaroid
  resume: "", // e.g. "/resume.pdf" — the button only shows once this is set
  email: "rajrozario2024@gmail.com",
  github: "https://github.com/RJXavier",
  linkedin: "https://www.linkedin.com/in/raj-xavier-rozario-949459252/",
};

/* ------------------------------------------------------------------ */
/* Tech stack                                                          */
/* ------------------------------------------------------------------ */

export type SkillGroup = { title: string; items: string[] };

/** The toolkit, in three kinds of work, each split into a few smaller groups. */
export const SKILL_FAMILIES: { title: string; tone: Tone; blurb: string; groups: SkillGroup[] }[] = [
  {
    title: "Building software",
    tone: "aqua",
    blurb: "Web, mobile and game builds, from API to interface.",
    groups: [
      { title: "Languages", items: ["Python", "Java", "C#", "Kotlin", "JavaScript", "TypeScript"] },
      { title: "Frameworks", items: ["React", "Next.js", "Django", "FastAPI", "REST APIs", "Jetpack Compose", "Unity", "Godot"] },
      { title: "How I ship", items: ["Git & GitHub", "Unit testing", "Agile & Waterfall", "Jira", "Figma", "Android Studio"] },
    ],
  },
  {
    title: "Making sense of data",
    tone: "pink",
    blurb: "Cleaning, modelling and reporting on data.",
    groups: [
      { title: "Analysis & BI", items: ["SQL", "R", "Pandas", "NumPy", "Excel", "Power BI", "Tableau"] },
      { title: "Machine learning", items: ["scikit-learn", "TensorFlow", "PyTorch", "OpenCV", "YOLO & CNNs", "Google Colab", "Anaconda"] },
      { title: "Databases & big data", items: ["MySQL", "Oracle DB", "SQLAlchemy", "SQLite / Room", "Hadoop", "Spark", "Hive"] },
    ],
  },
  {
    title: "Supporting systems",
    tone: "lime",
    blurb: "Keeping people, devices and networks running.",
    groups: [
      { title: "Help desk", items: ["Troubleshooting", "Hardware setup", "Ticketing & remote support", "User access management", "Microsoft 365", "IT documentation"] },
      { title: "Systems & networks", items: ["System administration", "Active Directory", "TCP/IP, DNS & DHCP", "Network security", "Hyper-V"] },
      { title: "Platforms & scripting", items: ["Windows", "Linux", "macOS", "Bash", "PowerShell", "Docker", "AWS basics"] },
    ],
  },
];

/** Every group on its own, flattened (for the tapes, ribbon and marquee), carrying its family's tone. */
export const SKILLS: { title: string; tone: Tone; blurb: string; items: string[] }[] = SKILL_FAMILIES.flatMap((f) =>
  f.groups.map((g) => ({ title: g.title, tone: f.tone, blurb: f.blurb, items: g.items })),
);

/* ------------------------------------------------------------------ */
/* Projects (digicams) — newest first                                  */
/* ------------------------------------------------------------------ */

export type Category = "apps" | "games" | "ai" | "web" | "papers";

export type Project = {
  id: string;
  title: string;
  stack: string;
  role: string;
  year?: string;
  tone: Tone;
  categories: Category[];
  badge?: string;
  image?: string; // wide screenshot in public/images/projects/
  screens?: string[]; // phone screenshots, shown side by side in place of `image`
  imageFit?: "cover" | "contain"; // contain for diagrams that mustn't be cropped
  summary: string; // shown on the flipped "playback" screen
  links: Link[];
};

export const PROJECT_FILTERS: { id: "latest" | Category | "all"; label: string }[] = [
  { id: "latest", label: "latest" },
  { id: "apps", label: "apps" },
  { id: "games", label: "games" },
  { id: "ai", label: "ai & research" },
  { id: "web", label: "web" },
  { id: "papers", label: "publications" },
  { id: "all", label: "all" },
];

/** How many projects the "latest" filter shows. */
export const LATEST_COUNT = 6;

const GH = "https://github.com/RJXavier";

// Synced with the public repos on github.com/RJXavier, December 2026 (most recently updated first).
export const PROJECTS: Project[] = [
  {
    id: "pet-mart",
    title: "Pet-Mart",
    stack: "Next.js · TypeScript",
    role: "developer · team of three",
    year: "2026",
    tone: "pink",
    categories: ["web"],
    badge: "new",
    image: "/images/projects/pet-mart.webp",
    summary:
      "A pet adoption and supplies store. It began as a three-person uni project and grew into a full shop: dog profiles, a cart drawer, checkout and an admin dashboard.",
    links: [{ label: "code", href: `${GH}/Pet-Mart` }],
  },
  {
    id: "jets8",
    title: "JETS8",
    stack: "Kotlin · Jetpack Compose · Room",
    role: "solo developer & designer",
    year: "2026",
    tone: "aqua",
    categories: ["apps"],
    screens: ["/images/projects/jets8-log.webp", "/images/projects/jets8-graph.webp"],
    summary:
      "An offline, Y2K-inspired Android gym tracker. Log workouts, chase personal records and watch progress on hand-drawn charts.",
    links: [{ label: "code", href: `${GH}/JETS8` }],
  },
  {
    id: "little-acre",
    title: "Little Acre",
    stack: "Godot 4 · C#",
    role: "solo developer",
    year: "2026",
    tone: "lime",
    categories: ["games"],
    image: "/images/projects/little-acre-farm.webp",
    summary:
      "A cozy farming game, ported from Unity to Godot. Seasons, weather, crops, a small economy and save files.",
    links: [
      { label: "play demo", href: `${GH}/Little_Acre_GODOT/releases` },
      { label: "code", href: `${GH}/Little_Acre_GODOT` },
    ],
  },
  {
    id: "snapdish",
    title: "SnapDish",
    stack: "Flutter · FastAPI · YOLOv10",
    role: "data & recipe matching engineer",
    year: "2025",
    tone: "lilac",
    categories: ["apps", "ai"],
    badge: "HD 90/100",
    screens: ["/images/projects/snapdish-snap.webp", "/images/projects/snapdish-recom.webp"],
    summary:
      "Snap your fridge and get recipes ranked for you. YOLOv10-Nano spots 12 ingredients; I built the matching engine and dietary filters. Master's capstone.",
    links: [{ label: "code", href: `${GH}/SnapDish` }],
  },
  {
    id: "fly-with-me",
    title: "Fly With Me",
    stack: "HTML · CSS · JavaScript",
    role: "developer",
    year: "2024",
    tone: "navy",
    categories: ["web"],
    image: "/images/projects/fly-with-me-home.webp",
    summary:
      "A travel agency site with tour packages, online booking, customer accounts, an admin dashboard, and language and currency switching.",
    links: [{ label: "code", href: `${GH}/Fly-With-Me` }],
  },
  {
    id: "signvision",
    title: "SignVision",
    stack: "Python · TensorFlow · MobileNetV2 · BiLSTM",
    role: "co-author · bachelor's capstone",
    year: "2023",
    tone: "pink",
    categories: ["ai", "papers"],
    badge: "publication",
    image: "/images/projects/signvision.png",
    imageFit: "contain",
    summary:
      "Recognises Bangla Sign Language words in video with a MobileNetV2 + BiLSTM model. The code behind our paper.",
    links: [
      { label: "paper", href: `${GH}/Bangla-Sign-Language-Recognition-Model/blob/main/JAIR_Sign_Revised.pdf` },
      { label: "code", href: `${GH}/Bangla-Sign-Language-Recognition-Model` },
    ],
  },
  {
    id: "rice",
    title: "Rice Disease Detection",
    stack: "Python · CNN · InceptionV3 · EfficientNet",
    role: "co-author · ICTCS 2022, Springer",
    year: "2023",
    tone: "lime",
    categories: ["ai", "papers"],
    badge: "publication",
    image: "/images/projects/rice-disease.jpg",
    summary:
      "Spots diseases in 3,355 rice leaf photos with three deep learning models. EfficientNet led at 72.5% accuracy.",
    links: [{ label: "paper", href: "https://link.springer.com/chapter/10.1007/978-981-19-9638-2_20" }],
  },
  {
    id: "platformer",
    title: "Mountainside Adventure",
    stack: "Unity · C# · FMOD",
    role: "solo developer",
    year: "2023",
    tone: "lilac",
    categories: ["games"],
    image: "/images/projects/platformer.jpg",
    summary:
      "Modular scripts for a 2D Unity platformer: wall grabs, enemy AI, collectibles, scoring and FMOD sound.",
    links: [{ label: "code", href: `${GH}/Mountainside-Adventure-Platformer` }],
  },
  {
    id: "weather",
    title: "Weather App",
    stack: "Kotlin · Retrofit · Room",
    role: "solo developer",
    year: "2023",
    tone: "aqua",
    categories: ["apps"],
    image: "/images/projects/weather.jpg",
    summary:
      "An Android weather app with your local forecast, city search and saved favourite cities.",
    links: [{ label: "code", href: `${GH}/weather-app-android` }],
  },
  {
    id: "yolo",
    title: "YOLO Vehicle Recognition",
    stack: "Python · YOLOv5 · deep learning",
    role: "co-author · IJACSA, 2022",
    year: "2022",
    tone: "navy",
    categories: ["ai", "papers"],
    badge: "publication",
    image: "/images/projects/yolo-vehicles.jpg", // IJACSA journal cover
    summary:
      "Compared three YOLOv5 sizes on a large dataset of South Asian vehicles, rickshaws included. The large model came out on top.",
    links: [{ label: "paper", href: "https://doi.org/10.14569/IJACSA.2022.01309100" }],
  },
  {
    id: "library",
    title: "Library System",
    stack: "C# · Oracle DB",
    role: "developer",
    tone: "silver",
    categories: ["apps"],
    image: "/images/projects/library-system.jpg",
    summary:
      "A desktop library manager with separate admin and manager modes, built on an Oracle database following a Waterfall process.",
    links: [{ label: "code", href: `${GH}/library-system-csh` }],
  },
];


/* ------------------------------------------------------------------ */
/* "About me" stats on the back of the hero polaroid                   */
/* ------------------------------------------------------------------ */

export const HANDHELD_STATS = {
  className: "IT, software & data",
  level: "Master of IT, UOW · Distinction",
  items: ["Python", "SQL", "Kotlin", "UI/UX", "AI"],
  quest: "A full-time role",
};

/* ------------------------------------------------------------------ */
/* Journey (oldest first — keep it in date order)                      */
/* ------------------------------------------------------------------ */

export type Step = {
  title: string;
  where?: string; // leave out to hide the "platform" line on the ticket
  when?: string;
  status: "done" | "now" | "side"; // side = volunteering & leadership
  description?: string; // shown on the ticket when the stop is clicked
};

// Names and dates synced with LinkedIn (Experience + Education), December 2026.
export const JOURNEY: { year: string; steps: Step[] }[] = [
  {
    year: "2014",
    steps: [
      {
        title: "Finished O Levels",
        where: "S.F.X. Greenherald International School",
        when: "Jun 2006 – Jun 2014",
        status: "done",
      },
    ],
  },
  { year: "2016", steps: [{ title: "Finished A Levels", where: "S.F.X. Greenherald International School", when: "Jul 2014 – Jun 2016", status: "done" }] },
  {
    year: "2018",
    steps: [
      {
        title: "Started BSc Computer Science",
        where: "ULAB, Dhaka",
        when: "Feb 2018 – Mar 2023",
        status: "done",
        description: "Bachelor of Science in Computer Science at the University of Liberal Arts Bangladesh, with a focus on Web and Android development.",
      },
    ],
  },
  {
    year: "2019",
    steps: [
      {
        title: "Student Mentor",
        where: "ULAB",
        when: "Jan 2019 – Jul 2021",
        status: "side",
        description: "Mentored students one-on-one and in groups on study planning, goals and time management, and ran peer learning workshops.",
      },
      {
        title: "English Second Language Instructor",
        where: "ULAB",
        when: "Oct 2019 – Aug 2021",
        status: "done",
        description: "Planned and taught ESL lessons, built classroom materials, and tracked each student's progress with assessments and feedback.",
      },
    ],
  },
  {
    year: "2021",
    steps: [
      {
        title: "Graphic Design Intern → Graphic Designer",
        where: "Lead Gravity, Dhaka",
        when: "Aug 2021 – Jan 2022",
        status: "done",
        description: "Started as an intern and moved up to designer, making ads, landing pages and brand identities for food and tech clients.",
      },
    ],
  },
  {
    year: "2022",
    steps: [
      {
        title: "Software Engineer",
        where: "AlgoSoft Technologies, Dhaka",
        when: "Oct 2022 – Nov 2023",
        status: "done",
        description: "Refactored web modules into Django REST APIs, built React dashboards for stakeholders, and shipped releases through Dockerised staging.",
      },
    ],
  },
  {
    year: "2023",
    steps: [
      {
        title: "Graduated BSc Computer Science",
        where: "ULAB, Dhaka",
        when: "Mar 2023",
        status: "done",
        description: "Finished with a CGPA of 3.66 / 4.00, and my capstone became a co-authored paper.",
      },
    ],
  },
  {
    year: "2024",
    steps: [
      {
        title: "Started Master of IT",
        where: "UOW, Wollongong",
        when: "Feb 2024",
        status: "done",
        description: "Moved to Australia for a Master of Information Technology at the University of Wollongong.",
      },
      {
        title: "Restaurant Crew Member",
        where: "McDonald's",
        when: "Mar – Jun 2024",
        status: "done",
        description: "Prepared food to company and food-safety standards and kept drive-thru service fast during busy shifts.",
      },
      {
        title: "Student Volunteer",
        where: "UOW Pulse",
        when: "Mar 2024 – Feb 2025",
        status: "side",
        description: "Helped plan and run campus events, workshops and outreach, from registration and setup to on-the-day support.",
      },
      {
        title: "Front of Store Team Member",
        where: "Woolworths, Figtree",
        when: "Apr 2024 – now",
        status: "now",
        description: "Run POS transactions, keep stock data accurate in the store's inventory system, and carry out safety compliance checks.",
      },
    ],
  },
  {
    year: "2025",
    steps: [
      {
        title: "UniShop Retail Assistant",
        where: "UOW Pulse",
        when: "Feb 2025 – now",
        status: "now",
        description: "Run the POS and inventory software at the campus store, and served a diverse range of customers.",
      },
      {
        title: "Wellness Ambassador",
        where: "UOW Pulse",
        when: "Feb – Nov 2025",
        status: "side",
        description: "Represented UOW's wellbeing programs at campus events and got students talking about them.",
      },
      {
        title: "Volunteer Leader",
        where: "UOW Pulse",
        when: "Mar – Dec 2025",
        status: "side",
        description: "Recruited, trained and scheduled student volunteers, and kept events running smoothly with campus coordinators.",
      },
      {
        title: "UniActive Digital Ambassador",
        where: "UOW Pulse",
        when: "May – Nov 2025",
        status: "side",
        description: "Shot photos and video of gym events and wrote social posts, working to my own content calendar with the marketing team.",
      },
      {
        title: "Finished Master of IT",
        where: "UOW, Wollongong",
        when: "Dec 2025",
        status: "done",
        description: "Graduated with Distinction (WAM 77.69).",
      },
    ],
  },
  {
    year: "2026",
    steps: [
      {
        title: "Professional Year, IT",
        where: "Queensland International Business Academy",
        when: "Jul 2026 – now",
        status: "now",
        description: "The Professional Year Program in IT, building Australian workplace and communication skills.",
      },
    ],
  },
];

export const NEXT_STEP: { title: string; where: string; description?: string } = {
  title: "Full-Time Role in Tech",
  where: "waiting for the right team ✦",
};

/* ------------------------------------------------------------------ */
/* Certifications (CDs)                                                */
/* ------------------------------------------------------------------ */

export type Track = { name: string; href?: string };

export type Cert = {
  id: string;
  title: string;
  artist: string; // the issuer
  date: string;
  tone: Tone;
  description?: string; // short summary shown above the list
  tracksLabel: string; // heading for the list below
  tracks: Track[];
  credentialId?: string;
  verify: string;
};

// Synced with LinkedIn (Licenses & certifications), newest first.
const CR = "https://www.coursera.org/account/accomplishments";

export const CERTS: Cert[] = [
  {
    id: "google-it",
    title: "Google IT Support Professional Certificate",
    artist: "Google · via Coursera",
    date: "Oct 2026",
    tone: "aqua",
    description:
      "A six-course program preparing learners for entry-level IT support roles, about 3 months at 10 hours a week. Each of its six courses is listed on its own below.",
    tracksLabel: "What I learned",
    tracks: [
      { name: "Day-to-day IT support: computer assembly, wireless networking, installing programs and customer service" },
      { name: "End-to-end customer support, from identifying a problem to troubleshooting and debugging it" },
      { name: "Working with Linux, the Domain Name System, the command line and binary" },
    ],
    credentialId: "9GUMPIGNN3JT",
    verify: `${CR}/professional-cert/certificate/9GUMPIGNN3JT`,
  },
  {
    id: "google-tsf",
    title: "Technical Support Fundamentals",
    artist: "Google · via Coursera",
    date: "Oct 2026",
    tone: "lime",
    description:
      "Course 1 of the Google IT Support certificate, about 18 hours. An introduction to IT support, from how computers work to helping the people who use them.",
    tracksLabel: "What I learned",
    tracks: [
      { name: "How computers work, from binary up to hardware and software" },
      { name: "Computer hardware components and how to assemble a computer" },
      { name: "Operating system basics and installing an operating system" },
      { name: "Networking and internet fundamentals" },
      { name: "Troubleshooting methods, customer service and documenting my work" },
    ],
    credentialId: "T20601N5N9LF",
    verify: `${CR}/records/T20601N5N9LF`,
  },
  {
    id: "google-net",
    title: "The Bits and Bytes of Computer Networking",
    artist: "Google · via Coursera",
    date: "Oct 2026",
    tone: "navy",
    description:
      "Course 2 of the Google IT Support certificate, about 21 hours. How networks and the internet work, layer by layer, and how to fix them when they don't.",
    tracksLabel: "What I learned",
    tracks: [
      { name: "The layers of the TCP/IP network model and how data moves through them" },
      { name: "Ethernet, MAC addresses, IP addressing and subnetting" },
      { name: "Routing, TCP and UDP, ports and connections" },
      { name: "Network services such as DNS, DHCP and NAT" },
      { name: "Wireless networks, VPNs, the cloud and network troubleshooting tools" },
    ],
    credentialId: "LTRACDRT01MI",
    verify: `${CR}/records/LTRACDRT01MI`,
  },
  {
    id: "google-os",
    title: "Operating Systems and You: Becoming a Power User",
    artist: "Google · via Coursera",
    date: "Oct 2026",
    tone: "pink",
    description:
      "Course 3 of the Google IT Support certificate, about 27 hours. Hands-on Windows and Linux administration through both the GUI and the command line.",
    tracksLabel: "What I learned",
    tracks: [
      { name: "Using Windows and Linux through the graphical interface and the command line" },
      { name: "Managing users, groups and file permissions" },
      { name: "Installing and managing software packages" },
      { name: "Working with file systems and disks" },
      { name: "Monitoring processes and system performance, and remote access" },
    ],
    verify: "https://coursera.org/share/3584d77f99def725bbb2ce0e6f7ab02d",
  },
  {
    id: "google-sysadmin",
    title: "System Administration and IT Infrastructure Services",
    artist: "Google · via Coursera",
    date: "Oct 2026",
    tone: "lilac",
    description:
      "Course 4 of the Google IT Support certificate, about 23 hours. What system administrators do and how they run the services an organisation depends on.",
    tracksLabel: "What I learned",
    tracks: [
      { name: "The sysadmin role and how organisations set IT policies" },
      { name: "Setting up and managing servers and IT infrastructure services" },
      { name: "Directory services with Active Directory and LDAP" },
      { name: "Using cloud services and managing cloud infrastructure" },
      { name: "Backups, data recovery and disaster recovery planning" },
    ],
    credentialId: "DQWCPVZW50XY",
    verify: `${CR}/records/DQWCPVZW50XY`,
  },
  {
    id: "google-sec",
    title: "IT Security: Defense against the digital dark arts",
    artist: "Google · via Coursera",
    date: "Oct 2026",
    tone: "silver",
    description:
      "Course 5 of the Google IT Support certificate, about 22 hours. The threats IT teams face and the layered defences used to keep systems safe.",
    tracksLabel: "What I learned",
    tracks: [
      { name: "Common security threats and attacks" },
      { name: "Encryption, hashing and public key infrastructure" },
      { name: "Authentication, authorisation and accounting" },
      { name: "Firewalls, network security and defence in depth" },
      { name: "Building security policies and a security-aware culture" },
    ],
    credentialId: "JM11AXN1RYKI",
    verify: `${CR}/records/JM11AXN1RYKI`,
  },
  {
    id: "ms-900",
    title: "Microsoft 365 Fundamentals (MS-900)",
    artist: "Packt · via Coursera",
    date: "Oct 2026",
    tone: "pink",
    tracksLabel: "What I learned",
    tracks: [
      { name: "Microsoft 365 cloud services: SaaS, IaaS and PaaS" },
      { name: "Deploying and managing Microsoft 365 productivity and endpoint tools" },
      { name: "Zero Trust security and identity & access management" },
      { name: "Compliance, privacy and threat protection" },
    ],
    credentialId: "NV7BIAUN1YBN",
    verify: `${CR}/records/NV7BIAUN1YBN`,
  },
  {
    id: "comptia-a-core1",
    title: "CompTIA A+ Core 1: Hardware and Display Components",
    artist: "Skillsoft",
    date: "Sep 2026",
    tone: "navy",
    tracksLabel: "Details",
    tracks: [{ name: "Hardware and display components, CompTIA A+ Core 1" }],
    credentialId: "195361815",
    verify: "https://skillsoft.digitalbadges.skillsoft.com/dc4f0b49-2c7d-4208-8460-ba46a971af28",
  },
  {
    id: "r-classification",
    title: "R Classification & Clustering",
    artist: "Skillsoft",
    date: "Sep 2026",
    tone: "lilac",
    tracksLabel: "Details",
    tracks: [{ name: "Classification and clustering in R" }],
    credentialId: "193414618",
    verify: "https://skillsoft.digitalbadges.skillsoft.com/2123682f-f880-4cb5-94b3-170823097b2a",
  },
  {
    id: "r-data",
    title: "R Data Structures",
    artist: "Skillsoft",
    date: "Aug 2026",
    tone: "lime",
    tracksLabel: "Details",
    tracks: [{ name: "Data structures in R" }],
    credentialId: "192230676",
    verify: "https://skillsoft.digitalbadges.skillsoft.com/89f4ead3-e935-4e31-9839-314e388d4819",
  },
  {
    id: "mcp",
    title: "Model Context Protocol",
    artist: "Anthropic",
    date: "Jul 2026",
    tone: "aqua",
    tracksLabel: "What I learned",
    tracks: [{ name: "Building integrations that connect AI applications to external tools and data" }],
    verify: "",
  },
  {
    id: "acs",
    title: "ACS Associate Member",
    artist: "Australian Computer Society",
    date: "Jul 2026",
    tone: "silver",
    tracksLabel: "Memberships · B-sides",
    tracks: [{ name: "Australian Computer Society (ACS), Associate Member" }, { name: "UOW Computing Society" }],
    credentialId: "4484823",
    verify: "",
  },
];

/* ------------------------------------------------------------------ */
/* Milestones (receipts)                                               */
/* ------------------------------------------------------------------ */

export type Receipt = {
  id: string;
  store: string;
  year: string;
  title: string;
  line: [string, string]; // e.g. ["YEAR", "2024"]
  story: string;
  link?: Link;
};

// Oldest first.
export const MILESTONES: Receipt[] = [
  {
    id: "papers",
    store: "Research",
    year: "2022 – 2023",
    title: "Published Deep Learning Papers",
    line: ["PAPERS", "3"],
    story:
      "Co-authored research on Bangla Sign Language recognition, YOLO models for South Asian vehicle recognition, and automatic detection of rice diseases.",
  },
  {
    id: "scholarship",
    store: "Uni of Wollongong",
    year: "2024",
    title: "Postgraduate Academic Excellence Scholarship",
    line: ["AWARDED", "2024"],
    story: "Awarded by the University of Wollongong for academic excellence during my Master of Information Technology.",
  },
  {
    id: "volunteer-2024",
    store: "UOW Pulse",
    year: "2024",
    title: "Volunteer of the Year",
    line: ["YEAR", "2024"],
    story: "Recognised by UOW Pulse for leading and coordinating volunteer activities on campus.",
  },
  {
    id: "innovation-2025",
    store: "UOW Pulse",
    year: "2025",
    title: "Innovation & Community Award",
    line: ["YEAR", "2025"],
    story: "Awarded by UOW Pulse in 2025.",
  },
  {
    id: "distinction",
    store: "Uni of Wollongong",
    year: "Dec 2025",
    title: "Master of IT with Distinction",
    line: ["WAM", "77.69"],
    story: "Master of Information Technology (Information Systems Development), completed Feb 2024 – Dec 2025.",
  },
];

