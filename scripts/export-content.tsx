// Exports the current portfolio content into admin/fixtures/content.v1.json
// and admin/fixtures/media-manifest.tsv. Run with: bun ptf/scripts/export-content.tsx
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { HomeIcon } from "lucide-react";
import { Icons } from "@/components/icons";
import { DATA } from "../src/data/resume";

const ROOT = path.resolve(import.meta.dir, "../..");
const PTF = path.join(ROOT, "ptf");
const PUBLIC = path.join(PTF, "public");
const FIXTURES = path.join(ROOT, "admin", "fixtures");
const OUT_JSON = path.join(FIXTURES, "content.v1.json");
const OUT_TSV = path.join(FIXTURES, "media-manifest.tsv");

const CONTENT_TYPES: Record<string, string> = {
  webp: "image/webp",
  mp4: "video/mp4",
  pdf: "application/pdf",
};

const SOCIAL_ICONS = new Map<unknown, string>([
  [Icons.github, "github"],
  [Icons.linkedin, "linkedin"],
  [Icons.x, "x"],
  [Icons.email, "email"],
]);

const NAV_ICONS = new Map<unknown, string>([
  [HomeIcon, "home"],
  [Icons.globe, "globe"],
  [Icons.dashboard, "resume"],
]);

type Media = {
  key: string;
  contentType: string;
  width: number | null;
  height: number | null;
  posterKey: string | null;
};

// key -> { source path, contentType }; insertion order kept for the manifest.
// Manifest paths are written relative to ptf/public.
const manifest = new Map<string, { src: string; contentType: string }>();

function fail(message: string): never {
  throw new Error(message);
}

function publicFile(ref: string): string {
  const file = path.join(PUBLIC, ref);
  if (!existsSync(file)) fail(`missing media file: ${file}`);
  return file;
}

function extOf(file: string): string {
  return path.extname(file).slice(1).toLowerCase();
}

function register(file: string, contentType: string): string {
  const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
  const key = `${sha}.${extOf(file)}`;
  if (!manifest.has(key)) manifest.set(key, { src: file, contentType });
  return key;
}

function probeSize(file: string): { width: number; height: number } {
  const run = Bun.spawnSync([
    "ffprobe", "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "json", file,
  ]);
  if (run.exitCode !== 0) fail(`ffprobe failed for ${file}: ${run.stderr.toString()}`);
  const stream = JSON.parse(run.stdout.toString()).streams?.[0];
  if (!stream?.width || !stream?.height) fail(`ffprobe found no size for ${file}`);
  return { width: stream.width, height: stream.height };
}

// `ref` is a site path such as "/media/goku.webp". Empty means no media.
function mediaFor(ref: string): Media | null {
  if (!ref) return null;
  const file = publicFile(ref);
  const ext = extOf(file);
  const contentType = CONTENT_TYPES[ext] ?? fail(`unsupported media type: ${file}`);
  const key = register(file, contentType);
  const size = ext === "pdf" ? { width: null, height: null } : probeSize(file);

  let posterKey: string | null = null;
  if (ext === "mp4") {
    const poster = publicFile(ref.replace(/\.mp4$/, ".webp"));
    posterKey = register(poster, "image/webp");
  }
  return { key, contentType, ...size, posterKey };
}

function iconFor(map: Map<unknown, string>, component: unknown, where: string): string {
  return map.get(component) ?? fail(`unknown icon for ${where}`);
}

// Strings from the array; drops holes (null/undefined/non-string entries).
const skills = DATA.skills.filter((s): s is string => typeof s === "string");

const content = {
  version: 1,
  settings: {
    title: "Chirag S Kotian - DevOps Engineer & Full Stack Developer | Multi-Cloud Expert",
    shortName: "Chirag DevOps",
    description:
      "Chirag S Kotian - DevOps Engineer & Full Stack Developer specializing in multi-cloud infrastructure (AWS, GCP, Azure), automation, and modern web development. Expert in building scalable systems and optimizing deployment pipelines across cloud platforms.",
    keywords: [
      "Chirag S Kotian", "Chirag Kotian", "Chirag S Kotian DevOps", "Chirag Kotian Engineer",
      "Chirag S Kotian India", "Chirag Kotian Udupi", "Chirag S Kotian Karnataka",
      "DevOps Engineer", "Full Stack Developer", "Cloud Infrastructure", "AWS",
      "Google Cloud Platform", "Microsoft Azure", "Kubernetes", "Docker", "Terraform", "Ansible",
      "CI/CD", "Jenkins", "GitLab CI/CD", "GitHub Actions", "Prometheus", "Grafana", "ELK Stack",
      "Infrastructure as Code", "Cloud Security", "DevSecOps", "Microservices",
      "Container Orchestration", "Linux", "Shell Scripting", "Python", "JavaScript", "TypeScript",
      "Node.js", "React", "Next.js", "Express.js", "MongoDB", "PostgreSQL", "MySQL",
      "API Development", "RESTful APIs", "GraphQL", "Web Development", "Frontend Development",
      "Backend Development", "Database Design", "System Architecture", "Software Engineering",
      "Agile Development", "Scrum", "Multi-Cloud Architecture", "Cloud Migration",
      "Cost Optimization", "Disaster Recovery", "Backup Solutions", "Udupi", "Karnataka", "India",
      "Remote Work", "Freelance DevOps", "Cloud Consultant", "Full Stack Engineer",
      "Software Developer", "Tech Professional", "IT Professional", "Computer Science",
      "MCA Student", "BCA Graduate",
    ],
    themeColor: "#000000",
    shareImage: null,
  },
  profile: {
    name: DATA.name,
    initials: DATA.initials,
    location: DATA.location,
    locationLink: DATA.locationLink,
    description: DATA.description,
    summary: DATA.summary,
    email: DATA.contact.email,
    tel: DATA.contact.tel,
    avatar: mediaFor(DATA.avatarUrl),
    resume: mediaFor("/c.pdf"),
  },
  skills,
  education: DATA.education.map((e) => ({
    school: e.school,
    degree: e.degree,
    href: e.href,
    logo: mediaFor(e.logoUrl),
    start: e.start,
    end: e.end,
  })),
  projects: DATA.projects.map((p) => ({
    title: p.title,
    href: p.href,
    dates: p.dates,
    description: p.description,
    technologies: [...p.technologies],
    links: p.links.map((l) => ({ type: l.type, href: l.href })),
    image: mediaFor(p.image),
    video: mediaFor(p.video),
  })),
  socials: Object.values(DATA.contact.social).map((s) => ({
    name: s.name,
    url: s.url,
    icon: iconFor(SOCIAL_ICONS, s.icon, `social ${s.name}`),
    navbar: s.navbar,
  })),
  sections: [
    {
      key: "hero",
      heading: "Hi, I'm Chirag 👋",
      intro: "",
      body: DATA.description,
      visible: true,
    },
    {
      key: "about",
      heading: "About",
      intro: "",
      body: DATA.summary,
      visible: true,
    },
    { key: "education", heading: "Education", intro: "", body: "", visible: true },
    { key: "skills", heading: "Skills", intro: "", body: "", visible: true },
    {
      key: "projects",
      heading: "Check out my latest work",
      intro: "My Projects",
      body:
        "I've worked on a variety of projects, from simple websites to complex web applications. Here are a few of my favorites.",
      visible: true,
    },
    {
      key: "contact",
      heading: "Get in Touch",
      intro: "Contact",
      body: `Ready to collaborate? Feel free to reach out [on Twitter/X](${DATA.contact.social.X.url}) for DevOps consulting, infrastructure automation, or full-stack development projects. I'm always excited to discuss innovative solutions and new opportunities!`,
      visible: true,
    },
  ],
  nav: DATA.navbar.map((n) => ({
    label: n.label,
    href: n.href,
    icon: iconFor(NAV_ICONS, n.icon, `nav ${n.label}`),
  })),
  pages: [
    { key: "projects", title: "", description: "" },
    { key: "resume", title: "", description: "" },
    {
      key: "blog",
      title: "Blog",
      description: "My thoughts on Full Stack Blockchain development, life, and more.",
    },
  ],
};

mkdirSync(FIXTURES, { recursive: true });
// The API returns pages sorted by key.
content.pages.sort((a, b) => a.key.localeCompare(b.key));
writeFileSync(OUT_JSON, JSON.stringify(content, null, 2) + "\n");
writeFileSync(
  OUT_TSV,
  [...manifest].map(([key, m]) => `${key}\t${path.relative(PUBLIC, m.src)}\t${m.contentType}`).join("\n") + "\n",
);

console.log(`wrote ${OUT_JSON}`);
console.log(`wrote ${OUT_TSV} (${manifest.size} unique files)`);
