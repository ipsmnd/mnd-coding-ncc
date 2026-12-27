/* ============================================================
   DATA ACCESS — merges admin edits stored in this browser
   with the base course content.
   ============================================================ */
import { store } from "./config.js";
import { EXPLAINERS } from "./explainers.js";
import { BASE_COURSES, LESSONS, RESOURCES, POSTS, PROJECTS, PROJECT_GUIDES, FAQS, PATHS } from "./courseData.js";

export { BASE_COURSES, LESSONS, RESOURCES, POSTS, PROJECTS, PROJECT_GUIDES, FAQS, PATHS };

export function getCourses() {
  const ov = store.get("admin:courses", {});
  const extra = store.get("admin:extraLessons", {});
  const status = store.get("admin:lessonStatus", {});
  const custom = store.get("admin:customCourses", []);
  const all = [...BASE_COURSES.map(c => ({ ...c, custom: false })), ...custom.map(c => ({ ...c, custom: true }))];
  return all.filter(c => !(ov[c.slug] && ov[c.slug].deleted)).map(c => {
    const o = ov[c.slug] || {};
    const course = { ...c, ...o };
    course.modules = (c.modules || []).map((m, mi) => {
      const lessons = m.topics.map((t, li) => ({ key: `${c.slug}/m${mi + 1}-l${li + 1}`, id: `m${mi + 1}-l${li + 1}`, title: t, custom: false }))
        .concat(((extra[c.slug] || {})[mi] || []).map((x, xi) => ({ key: `${c.slug}/m${mi + 1}-x${xi + 1}`, id: `m${mi + 1}-x${xi + 1}`, title: x.title, body: x.body, custom: true })));
      lessons.forEach(l => { l.status = status[l.key] || "published"; l.module = mi; l.minutes = LESSONS[l.key]?.minutes || (m.project ? 90 : 35); l.authored = !!LESSONS[l.key] || l.custom; });
      return { ...m, index: mi, lessons };
    });
    course.allLessons = course.modules.flatMap(m => m.lessons);
    course.lessons = course.allLessons.filter(l => l.status === "published");
    course.hours = Math.max(1, Math.round(course.lessons.reduce((a, l) => a + l.minutes, 0) / 60));
    course.route = "/courses/" + c.slug;
    return course;
  });
}
export const findCourse = s => getCourses().find(c => c.slug === s);
export const findLesson = (c, id) => c && c.lessons.find(l => l.id === id);

/* Course categories for the header menu, mobile nav and footer */
export const CAT_ICON = { Networking: "network", Cloud: "cloud", Cybersecurity: "shield", "Penetration Testing": "target" };
export const catHref = cat => "/courses?cat=" + encodeURIComponent(cat);
export function courseCats() {
  const m = new Map();
  getCourses().forEach(c => { if (!m.has(c.category)) m.set(c.category, []); m.get(c.category).push(c); });
  return [...m].map(([name, list]) => ({ name, list, icon: CAT_ICON[name] || list[0].icon }));
}

/* Sections that open only for signed-in students */
export const STUDENT_ONLY = ["/projects", "/resources", "/practice"];
export const isStudentOnly = h => STUDENT_ONLY.some(p => h === p || h.startsWith(p + "/") || h.startsWith(p + "?"));

export const LEARN_MENU = [
  { title: "Study", items: [
    ["Learning Paths", "/learning-paths", "route", "Step-by-step tracks from fundamentals to projects"],
    ["Visual Explainers", "/explainers", "play", "Animated step-through diagrams by MND CODE"],
    ["Interactive Guides", "/guides", "compass", "Free visual guides to networking, electronics and more"],
    ["Projects", "/projects", "layers", "Guided projects with checklists and deliverables"],
    ["Resources", "/resources", "book", "Cheat sheets, guides and reference material"]] },
  { title: "Practice", items: [
    ["Labs", "/labs", "flask", "Ten hands-on browser exercises"],
    ["Practice Arena", "/practice", "target", "Topic practice and timed mock exams"]] }
];
export const learnMenu = user => LEARN_MENU.map(g => ({ ...g, items: g.items.filter(([, h]) => user || !isStudentOnly(h)) })).filter(g => g.items.length);

export const LAB_LIST = [
  { id: "subnet", title: "Subnetting calculator", icon: "network", desc: "Network, broadcast, mask and host range for any IPv4/CIDR, plus practice questions." },
  { id: "osi", title: "OSI model explorer", icon: "layers", desc: "Click through all seven layers with real devices, protocols and examples." },
  { id: "packet", title: "Packet journey", icon: "route", desc: "Step a packet from laptop to web server and watch headers change hop by hop." },
  { id: "dns", title: "DNS lookup simulator", icon: "globe", desc: "Resolve names through root, TLD and authoritative servers using sample records." },
  { id: "linux", title: "Linux command quiz", icon: "terminal", desc: "Complete six tasks in a safe simulated terminal." },
  { id: "cloud", title: "Cloud architecture builder", icon: "cloud", desc: "Place components in public and private subnets and pass the design checks." },
  { id: "firewall", title: "Firewall rule evaluation", icon: "shield", desc: "Predict which synthetic packets an ordered rule set allows or denies." },
  { id: "quiz", title: "Knowledge quizzes", icon: "target", desc: "Ten-question quizzes drawn from each course's module checks." },
  { id: "vuln", title: "Vulnerability prioritisation", icon: "bug", desc: "Rank sample findings by real risk, not only CVSS score." },
  { id: "report", title: "Security report writing", icon: "file", desc: "Write a finding for a fictional lab scenario and get structured feedback." }
];

/* Live labs — real vendor-style consoles hosted by NetworkersHome, opened in a new tab */
export const LIVE_LABS = [
  { id: "netsim", title: "Network Simulator (NetSim)", icon: "network", url: "https://netsim.networkershome.com", desc: "Build topologies and practise switching, routing and device configuration." },
  { id: "fortinet", title: "Fortinet Firewall", icon: "shield", url: "https://fortinet.networkershome.com", desc: "Work with a FortiGate-style console: policies, NAT, VPN and security profiles." },
  { id: "dnac", title: "Cisco DNA Center", icon: "layers", url: "https://dnac.networkershome.com", desc: "Explore intent-based networking: device inventory, assurance and automation." },
  { id: "sdwan", title: "SD-WAN", icon: "route", url: "https://sdwan-demo.networkershome.com", desc: "See how SD-WAN steers traffic across branch sites and links." },
  { id: "paloalto", title: "Palo Alto Firewall", icon: "lock", url: "https://paloalto-fw.networkershome.com", desc: "Practise next-generation firewall rules, App-ID and threat prevention." },
  { id: "ise", title: "Cisco ISE", icon: "users", url: "https://ise.networkershome.com", desc: "Network access control: authentication, authorization and policy sets." },
  { id: "attacksim", title: "Attack Simulator", icon: "target", url: "https://attacksim.networkershome.com", desc: "Watch simulated attacks unfold and see how defences detect and stop them." },
  { id: "zscaler", title: "Zscaler Internet Access", icon: "cloud", url: "https://zscaler.networkershome.com/zia/dashboard/security", desc: "Cloud security: secure web gateway dashboards, URL filtering and threat insights." }
];

/* Interactive guides — free external learning sites, opened in a new tab */
export const GUIDES = [
  { id: "protocol-explorer", group: "Networking & the internet", title: "Networking", icon: "globe", url: "https://protocol-explorer-alpha.vercel.app", desc: "Learn how the internet works by exploring the protocols that carry your data." },
  { id: "well-kept-secrets", group: "Networking & the internet", title: "Security", icon: "lock", url: "https://well-kept-secrets.vercel.app", desc: "Animated diagrams on how the world's systems are kept secure, from the first codes to HTTPS, Bitcoin, AI and quantum computers." },
  { id: "designed-to-scale", group: "Software & computer science", title: "System Design", icon: "server", url: "https://designed-to-scale.vercel.app", desc: "Interactive system design: load balancing, caching, sharding, consensus and queues, from one server to millions of users." },
  { id: "byte-sized-algorithms", group: "Software & computer science", title: "Data Structures", icon: "chart", url: "https://byte-sized-algorithms.vercel.app/#/big-o/1", desc: "Data structures and algorithms in 86 short, step-by-step lessons, starting with Big-O." },
  { id: "electronics-101", group: "Electronics & hardware", title: "Electronics 101", icon: "flame", url: "https://electronics-101-six.vercel.app", desc: "3D lessons on batteries, resistors, LEDs, capacitors, transistors, sensors, 555 timers and logic gates." },
  { id: "how-its-wired", group: "Electronics & hardware", title: "How It's Wired", icon: "home", url: "https://how-its-wired.vercel.app", desc: "3D lessons on the electricity in your home: plugs, switches, fuses, RCDs, earthing and solar panels." },
  { id: "learn-arduino", group: "Electronics & hardware", title: "Learn Arduino", icon: "wrench", url: "https://learn-arduino-red.vercel.app", desc: "16 beginner lessons on a 3D Arduino board: wire LEDs, buttons, sensors and motors, then run the code." },
  { id: "learn-esp32", group: "Electronics & hardware", title: "Learn ESP32", icon: "network", url: "https://learn-esp32.vercel.app", desc: "20 beginner lessons on a 3D ESP32 board: sensors, motors, Wi-Fi and Bluetooth." },
  { id: "roverkit", group: "Electronics & hardware", title: "RoverKit", icon: "route", url: "https://roverkit.vercel.app/#parts", desc: "Build a four-wheel robot car with an Arduino UNO or ESP32 in 3D, then drive it in a simulator." }
];

/* Site-wide search */
export function searchIndex(user) {
  const out = [];
  getCourses().forEach(c => {
    out.push({ t: c.title, s: c.short, k: "Course", h: c.route });
    c.modules.forEach((m, i) => out.push({ t: `Module ${i + 1}: ${m.title}`, s: c.title, k: "Module", h: `${c.route}?m=${i + 1}` }));
    c.lessons.forEach(l => out.push({ t: l.title, s: c.title, k: "Lesson", h: `/learn/${c.slug}/${l.id}` }));
  });
  RESOURCES.forEach(r => out.push({ t: r.title, s: r.type, k: "Resource", h: "/resources?r=" + r.id }));
  POSTS.forEach(p => out.push({ t: p.title, s: p.excerpt, k: "Blog", h: "/blog/" + p.slug }));
  PROJECTS.forEach(p => out.push({ t: p.title, s: "Example project", k: "Project", h: p.guide ? "/projects/" + p.guide : "/projects" }));
  PROJECT_GUIDES.forEach(g => out.push({ t: g.title, s: "Project guide · checklist + " + g.projects.length + " projects", k: "Guide", h: "/projects/" + g.slug }));
  LAB_LIST.forEach(l => out.push({ t: l.title, s: l.desc, k: "Lab", h: "/labs?t=" + l.id }));
  EXPLAINERS.forEach(x => out.push({ t: x.title, s: "Visual explainer · " + x.summary, k: "Explainer", h: "/explainers/" + x.id }));
  GUIDES.forEach(g => out.push({ t: g.title, s: g.desc, k: "Guide", h: "/guides" }));
  LIVE_LABS.forEach(l => out.push({ t: "Live lab: " + l.title, s: l.desc, k: "Project", h: "/projects#live-labs" }));
  [["Practice Arena — mock tests", "/practice"], ["Mock exam (timed)", "/practice?mode=exam"], ["Learning paths", "/learning-paths"], ["Visual explainers", "/explainers"], ["Interactive guides", "/guides"], ["FAQ", "/faq"], ["Contact us", "/contact"], ["About MND CODE", "/about"]].forEach(([t, h]) => out.push({ t, s: "Page", k: "Page", h }));
  return user ? out : out.filter(x => !isStudentOnly(x.h));
}
export function searchFn(q, user, limit = 40) {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex(user).map(x => { const hay = (x.t + " " + x.s).toLowerCase(); let score = 0; for (const t of terms) { if (!hay.includes(t)) return null; score += x.t.toLowerCase().includes(t) ? 3 : 1; } if (x.k === "Course") score += 2; return { ...x, score }; }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, limit);
}
