"use client";
import SplitText from "../SplitText";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ExternalLink } from "lucide-react";

type Step = {
  id: string;
  period: string;
  title: string;
  place: string;
  image: string;
  text: string;
  points?: string[];
  chips?: string[];
  links?: { label: string; href: string }[];
  badge?: string;
  side?: boolean; // the "side by side" track that runs next to college
};

// The path, top to bottom, oldest first.
const steps: Step[] = [
  {
    id: "xii",
    period: "2022 - 2024",
    title: "Class XII",
    place: "Prince Srivari Vidyalaya, Chennai",
    image: "/imgs/educations/prince.png",
    text: "Finished school with 91.4% in CBSE, then moved on to computer science at Amrita.",
    chips: ["CBSE", "91.4%"],
  },
  {
    id: "amrita-1-2",
    period: "2024 - 2026",
    title: "College, years 1 and 2",
    place: "Amrita Vishwa Vidyapeetham, Chennai",
    image: "/imgs/stickers/amrita.webp",
    text: "B.Tech in Computer Science and Engineering with a CGPA of 8.98. Maths and hardware basics first, then competitive coding.",
    points: [
      "Courses: Digital Electronics, Linear Algebra, Probability, Discrete Mathematics",
      "Top 6 in the Code Auction at the AVV GFG chapter, Feb 2026",
      "Selected for ICPC Regionals, in the top 300 of the Prelims",
    ],
    chips: ["CGPA 8.98", "LeetCode 1500+", "ICPC Regionals"],
  },
  {
    id: "aai",
    period: "May - Jun 2026",
    title: "Software Developer Intern",
    place: "Airports Authority of India, Chennai",
    image: "/imgs/achievements/AAI.png",
    text: "With a team of six, replaced manual tracking of the airport's IT equipment with one web app.",
    points: [
      "Tracks about 7,000 assets and 600 to 700 employees",
      "Built the React frontend and a 10-table MySQL database with indexed search",
      "Added JWT sign-in, and search by asset, user or floor",
      "Helped test and deploy it for intranet and online use. It cleared the final review with the IT head.",
    ],
    chips: ["React", "TypeScript", "MySQL", "JWT"],
    links: [
      { label: "Proof of experience", href: "https://drive.google.com/file/d/1I_cm8E_vcu_bvDEbnj-hxhdhAtAFm8hQ/view?usp=drive_link" },
      { label: "Code", href: "https://github.com/Ganath-Avinash/AAI_Software" },
    ],
  },
  {
    id: "amrita-3",
    period: "2026 - 2027",
    title: "College, 3rd year",
    place: "Amrita Vishwa Vidyapeetham, Chennai",
    image: "/imgs/stickers/amrita.webp",
    text: "Building real products with teams, and looking for the next internship.",
    points: [
      "Qrious, an AI quantum learning platform, with a team of four (Jul to Aug 2026)",
      "CIRA, a student growth platform for the placement team, with a team of six (Aug to Nov 2026)",
      "RAG Triage, a support-ticket agent that cites its sources (Nov 2026 to now)",
    ],
    chips: ["Now", "Graduating 2028"],
    badge: "Now",
  },
  {
    id: "side",
    period: "Alongside college",
    title: "Freelancing and side projects",
    place: "For clients and for myself",
    image: "/imgs/stickers/github.webp",
    text: "Freelance work next to my studies, plus side projects I build for myself to automate my daily work and other things. Also an IEEE member.",
    links: [{ label: "IEEE membership proof", href: "https://drive.google.com/file/d/1YWLkzK-bkyD_zSp1O3Tbli8VICXghLNI/view?usp=sharing" }],
    side: true,
  },
];

function StepCard({ step, index }: { step: Step; index: number }) {
  const left = index % 2 === 0;
  const reduce = useReducedMotion();
  return (
    <li className="relative grid grid-cols-[2.5rem_1fr] gap-x-4 md:grid-cols-[1fr_3rem_1fr] md:gap-x-8 pb-12 last:pb-0">
      {/* Marker on the line */}
      <div className="relative z-10 flex justify-center md:col-start-2 md:row-start-1">
        <motion.div
          initial={reduce ? false : { scale: 0.5, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-35% 0px -35% 0px" }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className={`mt-1 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white dark:bg-zinc-900 ${step.badge ? "border-zinc-900 shadow-[0_0_0_6px_rgba(113,113,122,0.2)] dark:border-zinc-200" : "border-zinc-300 dark:border-zinc-600"}`}
        >
          <span className="text-sm font-bold text-zinc-700 dark:text-zinc-200" aria-hidden="true">{index + 1}</span>
        </motion.div>
      </div>

      {/* Card */}
      <motion.article
        initial={reduce ? false : { opacity: 0, x: left ? -40 : 40, y: 20 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, margin: "-12% 0px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`rounded-3xl border bg-white dark:bg-zinc-900 p-6 shadow-sm ${step.side ? "border-dashed border-zinc-300 dark:border-zinc-700" : "border-zinc-200 dark:border-zinc-800"} md:row-start-1 ${left ? "md:col-start-1" : "md:col-start-3"}`}
      >
        <div className="mb-4 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800">
            <Image src={step.image} alt="" width={36} height={36} className="h-9 w-9 object-contain" />
          </div>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              {step.period}
              {step.badge && <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] text-white dark:bg-zinc-200 dark:text-zinc-900">{step.badge}</span>}
            </p>
            <h3 className="text-lg font-bold leading-snug">{step.title}</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{step.place}</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{step.text}</p>
        {step.points && (
          <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
            {step.points.map((p) => (
              <li key={p} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-500" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        )}
        {step.chips && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {step.chips.map((c) => (
              <li key={c} className="rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 px-3 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">{c}</li>
            ))}
          </ul>
        )}
        {step.links && (
          <div className="mt-4 flex flex-wrap gap-3">
            {step.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-black dark:bg-zinc-300 px-4 py-2 text-sm font-medium text-white dark:text-black hover:opacity-80 transition-opacity">
                {l.label}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        )}
      </motion.article>
    </li>
  );
}

export default function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });

  return (
    <section id="experience" className="max-w-6xl mx-auto px-6 py-20">
      <div className="mb-14">
        <SplitText text="Experiences" className="text-3xl md:text-4xl font-bold tracking-tight mb-2" delay={50} duration={1.25} ease="power3.out" splitType="chars" from={{ opacity: 0, y: 40 }} to={{ opacity: 1, y: 0 }} threshold={0.1} rootMargin="-50px" textAlign="inherit" tag="h2" />
        <p className="text-zinc-500 dark:text-zinc-400 font-semibold tracking-widest uppercase text-sm">My roadmap so far</p>
      </div>

      <div className="relative">
        {/* The track, and the part of it you have scrolled through */}
        <div aria-hidden="true" className="absolute bottom-0 top-0 left-5 w-0.5 -translate-x-1/2 bg-zinc-200 dark:bg-zinc-800 md:left-1/2" />
        <motion.div
          aria-hidden="true"
          style={{ scaleY: reduce ? 1 : grow }}
          className="absolute bottom-0 top-0 left-5 w-0.5 -translate-x-1/2 origin-top bg-zinc-900 dark:bg-zinc-200 md:left-1/2"
        />
        <ol ref={ref} className="relative">
          {steps.map((step, i) => (
            <StepCard key={step.id} step={step} index={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}
