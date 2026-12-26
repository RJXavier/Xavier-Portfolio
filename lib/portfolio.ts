/*
 * The site's content: profile, skills, projects, journey, certifications and milestones.
 * (Section headings and a few small labels live in their section's file in components/liquid/.)
 *
 * Pictures go in public/images/; point at them by path, e.g. "/images/profile.jpg". A project
 * without a picture shows a tinted placeholder.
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
  role: "Software Engineer · IT Support", // each one becomes a sticker
  photo: "/images/profile.jpg", // behind the fogged glass portrait
  resume: "/resume.pdf", // in public/; the résumé sticker and button only show once this is set
  email: "rajrozario2024@gmail.com",
  github: "https://github.com/RJXavier",
  // Me in a few words, for the splash's top tape.
  facts: [
    "Based in NSW",
    "Master of IT @ UOW",
    "Graduated with Distinction",
    "3 deep learning papers",
    "Google IT Support certified",
    "Python · React · Kotlin · SQL",
    "Built end to end apps & dashboards",
    "Open to full-time roles",
  ],
  // At a glance, for the hero: what a recruiter looks for first.
  glance: ["has a Master's in IT", "building cool & functional apps", "enthusiastic to learn more", "loves designing"],
  linkedin: "https://www.linkedin.com/in/raj-xavier-rozario-949459252/",
};

/* ------------------------------------------------------------------ */
/* Toolkit                                                             */
/* ------------------------------------------------------------------ */

export type SkillGroup = { title: string; items: string[] };

/** The toolkit, in three kinds of work, each split into a few smaller groups. */
export const SKILL_FAMILIES: { title: string; tone: Tone; blurb: string; groups: SkillGroup[] }[] = [
  {
    title: "Development",
    tone: "aqua",
    blurb: "Web and mobile builds, from API to interface.",
    groups: [
      { title: "Languages", items: ["Python", "C#", "Kotlin", "JavaScript", "TypeScript", "HTML", "CSS"] },
      { title: "Frameworks", items: ["React", "Next.js", "Django", "FastAPI", "REST APIs", "Jetpack Compose", "Godot"] },
      { title: "Methods", items: ["Git", "Adobe Creative Suite", "Agile & Waterfall", "Jira", "Figma", "Android Studio", "Testing"] },
    ],
  },
  {
    title: "Analysis",
    tone: "pink",
    blurb: "Cleaning, modelling and reporting on data.",
    groups: [
      { title: "Analysis & BI", items: ["SQL", "R", "Pandas", "NumPy", "Excel", "Power BI", "Tableau"] },
      { title: "Machine learning", items: ["Scikit-Learn", "TensorFlow", "PyTorch", "OpenCV", "YOLO & CNNs", "Google Colab", "Anaconda"] },
      { title: "Databases & big data", items: ["MySQL", "Oracle DB", "SQLAlchemy", "SQLite | Room", "Hadoop", "Spark", "Hive"] },
    ],
  },
  {
    title: "Support",
    tone: "lime",
    blurb: "Keeping people, devices and networks running.",
    groups: [
      { title: "Help desk", items: ["Troubleshooting", "Hardware Setup", "Ticketing & Remote Support", "User Access Management", "Microsoft 365", "IT Documentation"] },
      { title: "Systems & networks", items: ["System Administration", "Active Directory", "TCP/IP, DNS & DHCP", "Network Security", "Hyper-V"] },
      { title: "Platforms & scripting", items: ["Windows", "Linux", "macOS", "Bash", "PowerShell", "Docker", "AWS"] },
    ],
  },
];

/** Every group on its own, flattened (for the tapes, ribbon and marquee), carrying its family's tone. */
export const SKILLS: { title: string; tone: Tone; blurb: string; items: string[] }[] = SKILL_FAMILIES.flatMap((f) =>
  f.groups.map((g) => ({ title: g.title, tone: f.tone, blurb: f.blurb, items: g.items })),
);

/* ------------------------------------------------------------------ */
/* Projects, newest first                                             */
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
  summary: string;
  details: ProjectDetails;
  links: Link[];
};

/** The back of a project's card, shown when it's flipped open. */
export type ProjectDetails = {
  about: string; // what it is
  did: string[]; // what I did
  tools: string[];
  facts?: { value: string; label: string }[]; // up to three numbers worth knowing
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
    role: "developer · team of 3",
    year: "2026",
    tone: "pink",
    categories: ["web"],
    badge: "new",
    image: "/images/projects/pet-mart.webp",
    summary:
      "Began as a uni project and grew into a pet adoption and supplies store with dog profiles, a cart, checkout and an admin dashboard.",
    details: {
      about:
        "What started as a university project between three people became a full site for PetMart, a shop that rehomes dogs and sells what they need. Visitors can filter dogs by size and send an adoption request, or fill a cart with supplies and check out. Staff get a dashboard for orders and requests.",
      did: [
        "Co-built the site with two teammates, turning our university project into a Next.js store.",
        "Worked on the dog store with its adoption requests, and the product store with a cart on every page.",
        "Worked on the order and delivery maths, with automated tests, and a staff dashboard.",
        "Gave it a look and motion of its own, so it doesn't feel like every other online shop.",
      ],
      tools: ["Next.js", "React", "TypeScript", "CSS", "localStorage"],
      facts: [
        { value: "4", label: "pages: home, dogs, shop, admin" },
        { value: "$79", label: "free delivery line, tested" },
      ],
    },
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
      "An Android gym tracker. Log workouts, chase personal records and watch progress on hand-drawn charts.",
    details: {
      about:
        "A gym tracker for Android that works completely offline, with no account and no ads. It began as a plain set logger I needed for myself, with one rule: logging a set should take seconds, with one hand, mid-workout.",
      did: [
        "Designed and built the whole app on my own, from HTML mockups to the finished screens.",
        "Built the daily log, routines, a rest timer and progression hints that suggest the next weight to try.",
        "Drew the charts and the muscle heatmap by hand on Canvas instead of using a chart library.",
        "Kept everything in a local Room database, with CSV export and import and tested migrations.",
      ],
      tools: ["Kotlin", "Jetpack Compose", "Room", "Canvas", "JUnit", "Android Studio"],
      facts: [
        { value: "180", label: "built-in exercises" },
        { value: "11", label: "backgrounds to pick from" },
        { value: "0", label: "internet permissions" },
      ],
    },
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
      "A cozy farming game in Godot. Seasons, weather, crops, a small economy and save files.",
    details: {
      about:
        "A cosy top-down farming game. Till, plant, water and harvest through the seasons, chop trees, mine ore, craft and sell your harvest in town, then sleep and do it again.",
      did: [
        "Ported my unfinished Unity prototype to Godot 4 and fixed its bugs.",
        "Built the full farming loop: calendar, seasons, weather, energy and crops that only grow when watered.",
        "Added an economy with a shop and an overnight shipping bin, plus crafting, chests and a working smelter.",
        "Wrote a save system that keeps the whole world in one readable JSON file.",
      ],
      tools: ["Godot 4", "C#", ".NET", "JSON saves"],
      facts: [
        { value: "6", label: "crops to grow" },
        { value: "4", label: "seasons of 28 days" },
        { value: "2", label: "hand-built areas" },
      ],
    },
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
      "Snap your fridge and get recipes ranked for you. Built the matching engine and dietary filters. Master's capstone.",
    details: {
      about:
        "A phone app that turns a photo of your ingredients into recipes ranked for you. A detection model spots what's in the photo, then the backend scores every recipe that fits your diet. My Master's capstone, built in a team of six.",
      did: [
        "Built the matching engine in Python and FastAPI that scores recipes against the ingredients you have.",
        "Contributed to the recommendation pipeline, which combines rule-based filters with what you've picked, saved and viewed.",
        "Connected recipe data such as prep time, difficulty and cuisine to the API.",
      ],
      tools: ["Python", "FastAPI", "SQLAlchemy", "MySQL", "Pandas", "scikit-learn", "YOLOv10", "Flutter"],
      facts: [
        { value: "90/100", label: "High Distinction" },
        { value: "499", label: "recipes to match" },
        { value: "12", label: "ingredients recognised" },
      ],
    },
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
    details: {
      about:
        "A full travel agency site in plain HTML, CSS and JavaScript, with no framework and no build step. You can search packages and Bali stays, check live availability and book in four steps.",
      did: [
        "Built the package search, with filters for price, duration, rating and style that are kept in the URL.",
        "Built the booking flow, customer accounts and a wishlist.",
        "Made an admin dashboard with booking status, CSV export and a package editor.",
        "Added currency and language switching, keyboard support, and cut the images from about 15 MB to 2.5 MB.",
      ],
      tools: ["HTML", "CSS", "JavaScript", "localStorage", "WebP"],
      facts: [
        { value: "4", label: "step booking" },
        { value: "3", label: "languages" },
        { value: "4", label: "currencies" },
      ],
    },
    links: [{ label: "code", href: `${GH}/Fly-With-Me` }],
  },
  {
    id: "signvision",
    title: "SignVision",
    stack: "Python · TensorFlow · MobileNetV2 · BiLSTM",
    role: "project lead · team of 3 · bachelor's capstone",
    year: "2023",
    tone: "pink",
    categories: ["ai", "papers"],
    badge: "publication",
    image: "/images/projects/signvision.png",
    imageFit: "contain",
    summary:
      "Recognises Bangla Sign Language words in video with a MobileNetV2 + BiLSTM model. The code behind our paper.",
    details: {
      about:
        "A model that recognises Bangla Sign Language words from ordinary video. One network reads each frame and a second follows how the signs move over time. It's the model behind our paper, which compares it with two others.",
      did: [
        "Led a team of three on our bachelor's capstone, from recording signers to testing the final model.",
        "Captured footage and curated our own 200-word dataset.",
        "Developed and trained the model, which pairs MobileNetV2 with two bidirectional LSTMs.",
        "Co-wrote the paper, and later moved the code to current TensorFlow with tests.",
      ],
      tools: ["Python", "TensorFlow", "Keras", "MobileNetV2", "BiLSTM", "OpenCV"],
      facts: [
        { value: "93%", label: "on 100 words, in the paper" },
        { value: "85%", label: "on 200 words, in the paper" },
      ],
    },
    links: [
      { label: "paper", href: `${GH}/Bangla-Sign-Language-Recognition-Model/blob/main/JAIR_Sign_Revised.pdf` },
      { label: "code", href: `${GH}/Bangla-Sign-Language-Recognition-Model` },
    ],
  },
  {
    id: "rice",
    title: "Rice Disease Detection",
    stack: "Python · CNN · InceptionV3 · EfficientNet",
    role: "model development · ICTCS 2022, Springer",
    year: "2023",
    tone: "lime",
    categories: ["ai", "papers"],
    badge: "publication",
    image: "/images/projects/rice-disease.jpg",
    summary:
      "Spots diseases in 3,355 rice leaf photos with three deep learning models. EfficientNet led at 72.5% accuracy.",
    details: {
      about:
        "Research into spotting rice diseases from photos of the leaves, so a problem in the field can be identified early. We trained three deep learning models on the same photos and compared them.",
      did: [
        "Co-authored the paper, presented at ICTCS 2022 and published by Springer.",
        "Developed the deep learning models: a CNN, InceptionV3 and EfficientNet.",
        "Modified and trained them on the leaf photos, so they could be compared side by side.",
      ],
      tools: ["Python", "CNN", "InceptionV3", "EfficientNet"],
      facts: [
        { value: "3,355", label: "leaf photos" },
        { value: "72.5%", label: "best model's accuracy" },
        { value: "3", label: "models compared" },
      ],
    },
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
    details: {
      about:
        "A small 2D platformer in Unity, built from modular scripts so each piece can be reused in another level or another game.",
      did: [
        "Wrote the player movement, including wall grabs, and the camera behaviour.",
        "Scripted enemy AI, collectibles, pickups, health and scoring.",
        "Set up the menus, scene transitions, level events and a parallax background.",
        "Added the sound effects and music through FMOD.",
      ],
      tools: ["Unity", "C#", "FMOD", "Cinemachine", "TextMesh Pro"],
    },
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
    details: {
      about:
        "An Android weather app that shows the conditions where you are or in any city you search for, and remembers your favourites.",
      did: [
        "Pulled live weather from an API with Retrofit: temperature, humidity, pressure and wind.",
        "Added location detection and city search.",
        "Saved favourite cities in a local Room database.",
        "Built the interface with fragments, a navigation drawer and data binding.",
      ],
      tools: ["Kotlin", "Retrofit", "Room", "Data Binding", "XML", "Android Studio"],
    },
    links: [{ label: "code", href: `${GH}/weather-app-android` }],
  },
  {
    id: "yolo",
    title: "YOLO Vehicle Recognition",
    stack: "Python · YOLOv5 · deep learning",
    role: "data & testing · IJACSA, 2022",
    year: "2022",
    tone: "navy",
    categories: ["ai", "papers"],
    badge: "publication",
    image: "/images/projects/yolo-vehicles.jpg", // IJACSA journal cover
    summary:
      "Compared three YOLOv5 sizes on a large dataset of South Asian vehicles, rickshaws included. The large model came out on top.",
    details: {
      about:
        "Research into recognising the vehicles that fill South Asian roads, which most public datasets leave out. Recognising them reliably is a step towards smarter traffic systems.",
      did: [
        "Co-authored the paper, published in IJACSA in 2022.",
        "Cleaned and pre-processed the dataset of South Asian vehicles.",
        "Tested the model on it.",
        "Visualised the data for the paper.",
      ],
      tools: ["Python", "YOLOv5", "Deep learning"],
      facts: [
        { value: "3", label: "model sizes compared" },
      ],
    },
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
    details: {
      about:
        "A desktop app for running a library: the catalogue, the lending and the people who manage it.",
      did: [
        "Built separate logins for admins and managers, each with their own tools.",
        "Added book search, lending, and adding, editing and removing titles.",
        "Connected it to an Oracle database and handled errors along the way.",
        "Followed the Waterfall process from requirements to testing.",
      ],
      tools: ["C#", ".NET", "Oracle DB"],
    },
    links: [{ label: "code", href: `${GH}/library-system-csh` }],
  },
];


/* ------------------------------------------------------------------ */
/* Journey (oldest first — keep it in date order)                      */
/* ------------------------------------------------------------------ */

export type Step = {
  title: string;
  where?: string; // leave out to hide the place line
  when?: string;
  status: "done" | "now" | "side"; // side = volunteering & leadership
  description?: string;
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
        description: "Refactored web modules into Django REST APIs, built React dashboards for stakeholders, and shipped by Docker staging.",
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
/* Certifications, newest first                                       */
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
/* Milestones ("proud moments")                                       */
/* ------------------------------------------------------------------ */

export type Milestone = {
  id: string;
  store: string;
  year: string;
  title: string;
  line: [string, string]; // e.g. ["YEAR", "2024"]
  story: string;
};

// Oldest first.
export const MILESTONES: Milestone[] = [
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

