"use client";
import SplitText from "../SplitText";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Lock } from "lucide-react";
import { SiGithub } from "react-icons/si";

const gh = (name: string) => `https://github.com/Ganath-Avinash/${name}`;

type Category = "ai" | "web" | "more";
type Project = {
  title: string;
  category: Category;
  when: string;
  description: string;
  tech: string[];
  live?: string;
  code?: string;
  privateCode?: boolean;
  image?: string;
};

// Deskfolio's tech stickers, kept in /public/imgs/stickers. A tech without a sticker shows as text only.
const STICKER: Record<string, string> = {
  Python: "python", FastAPI: "fastapi", LangChain: "langchain", "Vector search": "vector", RAG: "rag",
  React: "react", MongoDB: "mongodb", Docker: "docker", "Tailwind CSS": "tailwind", JavaScript: "javascript",
  "Node.js": "node", MySQL: "mysql", ESP32: "worn-esp32", Git: "git", GitHub: "github", HTML: "html", CSS: "css",
};

const projects: Project[] = [
  {
    title: "Assets Management System",
    category: "web",
    when: "May to Jun 2026",
    description: "Built with a team of six at the Airports Authority of India. It replaced manual tracking of the airport's IT equipment and now tracks about 7,000 assets, with sign-in and search by asset, user or floor. It cleared the final review with the IT head.",
    tech: ["React", "TypeScript", "Tailwind CSS", "MySQL", "JWT"],
    code: gh("AAI_Software"),
    image: "/imgs/projects/p1.png",
  },
  {
    title: "RAG Triage",
    category: "ai",
    when: "In progress",
    description: "Sorts and prioritises support tickets for three organisations. Every answer cites its source, and when it is unsure it hands the ticket to a person instead of guessing.",
    tech: ["Python", "FastAPI", "LangChain", "Vector search", "RAG"],
    code: gh("RAG-based-Triage-solution-software-for-support-tickets"),
    image: "/imgs/projects/p2.png",
  },
  {
    title: "Qrious",
    category: "ai",
    when: "2026",
    description: "Teaches quantum computing through simulations you can run. Its assistant answers from three reference books, not from memory. Built in a team of four.",
    tech: ["React", "FastAPI", "MongoDB", "LangChain", "Docker"],
    live: "https://qrious-three.vercel.app/",
    code: gh("Quantum_CAPS"),
    image: "/imgs/projects/qrious.png",
  },
  {
    title: "PrepLens",
    category: "ai",
    when: "2026",
    description: "Shows students what their code really does. Step through a program line by line, or watch an SQL query run clause by clause, with an AI helper to explain each step.",
    tech: ["React", "TypeScript"],
    live: "https://prototype-preplens.vercel.app/",
    code: gh("PrepLens"),
    image: "/imgs/projects/preplens.png",
  },
  {
    title: "CIRA",
    category: "web",
    when: "2026",
    description: "Our placement team uses it to track student progress, run quizzes and share resources. I built the student dashboard, from the screens to the database. Team of six.",
    tech: ["React", "MongoDB"],
    live: "https://cira-rust-seven.vercel.app/",
    privateCode: true,
    image: "/imgs/projects/cira.png",
  },
  {
    title: "TrafficSense",
    category: "web",
    when: "2026",
    description: "Takes 16 years of transport data from 196 countries and forecasts how emissions would change if people travelled differently. Linear regression for next-year forecasts, with report export.",
    tech: ["Haskell", "Scotty", "React", "Tailwind CSS"],
    live: "https://ganath-avinash.github.io/Traffic_Emission_Haskell/scotty-web/static/",
    code: gh("Traffic_Emission_Haskell"),
    image: "/imgs/projects/p3.png",
  },
  {
    title: "The Secret Santa",
    category: "web",
    when: "2026",
    description: "Runs a gift exchange for friends in different cities. It keeps the draw valid when some pairs are not allowed, and repairs it if someone drops out, without revealing who has whom.",
    tech: ["JavaScript"],
    live: "https://secretsantasorted.vercel.app/",
    code: gh("The_Secret_Santa"),
    image: "/imgs/projects/secret-santa.png",
  },
  {
    title: "SentryX",
    category: "more",
    when: "In progress",
    description: "Detects a two-wheeler crash and texts the rider's location to their contacts. The rider can cancel a false alarm. A hackathon proof of concept.",
    tech: ["ESP32", "TinyML", "GPS", "GSM", "React"],
    code: gh("SentryX_EMB_IITM"),
    image: "/imgs/projects/sentrx.png",
  },
  {
    title: "ESP32 Gaming Console",
    category: "more",
    when: "2026",
    description: "A handheld with four games, a 0.96 inch OLED screen and one button that does everything.",
    tech: ["C++", "ESP32", "OLED"],
    code: gh("Retro_Games_Handled_ESP32"),
    image: "/imgs/projects/esp32.png",
  },
  {
    title: "Wits & Bytes",
    category: "web",
    when: "Early project",
    description: "One of my first web projects: a stock image and wallpaper browser inspired by Pexels. Mostly front end, built right after learning HTML, CSS and JavaScript.",
    tech: ["HTML", "CSS", "JavaScript"],
    live: "https://ganath-avinash.github.io/",
    code: gh("Ganath-Avinash.github.io"),
    image: "/imgs/projects/p4.png",
  },
  {
    title: "JavaScript Games",
    category: "more",
    when: "Early project",
    description: "A memory game and rock paper scissors, written in plain JavaScript to practise the DOM, events and game logic.",
    tech: ["JavaScript", "HTML", "CSS"],
    live: "https://ganath-avinash.github.io/Memory_Game/",
    code: "https://github.com/Ganath-Avinash",
    image: "/imgs/projects/p6.png",
  },
  {
    title: "Deskfolio",
    category: "more",
    when: "2026",
    description: "A notebook-style portfolio set on a desk: page turns, objects you can move, and a signature that writes itself.",
    tech: ["React", "JavaScript"],
    live: "https://deskfolio-gr.vercel.app/",
    code: gh("Deskfolio_GR"),
    image: "/imgs/projects/deskfolio.png",
  },
];

const FILTERS: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI" },
  { id: "web", label: "Web" },
  { id: "more", label: "Hardware & more" },
];

const TINT: Record<Category, string> = {
  ai: "from-violet-500/15 to-fuchsia-500/10",
  web: "from-sky-500/15 to-emerald-500/10",
  more: "from-amber-500/15 to-rose-500/10",
};

function Tech({ name }: { name: string }) {
  const sticker = STICKER[name];
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 py-1 pl-1.5 pr-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
      {sticker ? (
        <Image src={`/imgs/stickers/${sticker}.webp`} alt="" width={20} height={20} className="h-5 w-5 object-contain" />
      ) : (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-zinc-400 ml-1.5" />
      )}
      {name}
    </li>
  );
}

function Visual({ project }: { project: Project }) {
  if (project.image) {
    return (
      <div className="relative aspect-video overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <Image src={project.image} alt={`Screenshot of ${project.title}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
    );
  }
  const stickers = project.tech.filter((t) => STICKER[t]).slice(0, 4);
  return (
    <div className={`relative aspect-video overflow-hidden bg-gradient-to-br ${TINT[project.category]} flex items-center justify-center`} aria-hidden="true">
      <div className="flex -space-x-3">
        {stickers.length ? stickers.map((t, i) => (
          <Image key={t} src={`/imgs/stickers/${STICKER[t]}.webp`} alt="" width={96} height={96} className="h-20 w-20 object-contain drop-shadow-lg transition-transform duration-300 group-hover:-translate-y-1" style={{ rotate: `${(i - 1.5) * 6}deg` }} />
        )) : <span className="text-4xl font-black text-zinc-400/60">{project.title.slice(0, 2)}</span>}
      </div>
    </div>
  );
}

// A button that always shows. With no link yet it is a greyed-out placeholder, not a dead link.
function LinkButton({ href, label, icon, primary, name, locked }: { href?: string; label: string; icon: React.ReactNode; primary?: boolean; name: string; locked?: boolean }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all";
  if (!href) {
    return (
      <span aria-disabled="true" className={`${base} cursor-not-allowed border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-400 dark:text-zinc-500`}>
        {locked ? <Lock className="h-4 w-4" aria-hidden="true" /> : icon}
        {label}
        <span className="sr-only"> for {name}: {locked ? "private" : "link coming soon"}</span>
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} ${primary ? "bg-black dark:bg-zinc-300 text-white dark:text-black hover:opacity-80" : "border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}>
      {icon}
      {label}
      <span className="sr-only"> of {name}, opens in a new tab</span>
    </a>
  );
}

function Card({ project }: { project: Project }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <Visual project={project} />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex min-h-[3.25rem] items-start justify-between gap-3">
          <h3 className="text-xl font-bold tracking-tight">{project.title}</h3>
          <span className="shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            {project.when}
          </span>
        </div>
        <p className="mb-4 min-h-[5rem] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>
        <ul className="mb-5 flex min-h-[4.25rem] flex-wrap content-start gap-2" aria-label={`Built with, ${project.title}`}>
          {project.tech.map((t) => <Tech key={t} name={t} />)}
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-3">
          <LinkButton href={project.live} label="Live" icon={<ExternalLink className="h-4 w-4" aria-hidden="true" />} primary name={project.title} />
          <LinkButton href={project.code} label="Code" icon={<SiGithub className="h-4 w-4" aria-hidden="true" />} name={project.title} locked={project.privateCode} />
        </div>
      </div>
    </motion.li>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<"all" | Category>("all");
  const shown = projects.filter((p) => filter === "all" || p.category === filter);
  const list = shown;

  return (
    <section id="projects" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <SplitText text="Projects" className="text-3xl md:text-4xl font-bold mb-8 tracking-tight" delay={50} duration={1.25} ease="power3.out" splitType="chars" from={{ opacity: 0, y: 40 }} to={{ opacity: 1, y: 0 }} threshold={0.1} rootMargin="-50px" textAlign="inherit" tag="h2" />

        <div role="group" aria-label="Filter projects" className="mb-10 flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = f.id === "all" ? projects.length : projects.filter((p) => p.category === f.id).length;
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.id)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active ? "border-transparent bg-black text-white dark:bg-zinc-300 dark:text-black" : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}
              >
                {f.label} <span className={active ? "opacity-70" : "text-zinc-500 dark:text-zinc-400"}>{count}</span>
              </button>
            );
          })}
        </div>

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {list.map((project) => <Card key={project.title} project={project} />)}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}
