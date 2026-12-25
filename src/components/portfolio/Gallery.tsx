"use client";
import { useCallback, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SplitText from "../SplitText";

// Web-sized copies live in public/imgs/hobbies-web (originals stay in hobbies). Add a photo by adding its file name here.
const files = ["q1.jpg", "q2.jpg", "q3.jpg", "q4.jpg", "q5.jpg", "q6.jpg", "q7.jpg", "q8.jpg", "q9.jpg", "q10.jpg"];
const tints = ["#b7dfe7", "#f4d0b1", "#c7cfee", "#e8decc", "#cfe3c8", "#ecc7d6"];
const src = (i: number) => `/imgs/hobbies-web/${files[i]}`;

// Transition: the next photo is revealed by a wipe that travels in the swipe direction while the photo
// inside settles from a slight zoom. The old photo drifts back and fades underneath.
const EASE = [0.76, 0, 0.24, 1] as const;

export default function Gallery() {
  const [[index, dir], setPage] = useState<[number, number]>([0, 1]);
  const reduce = useReducedMotion();

  const go = useCallback((to: number, d?: number) => {
    const next = (to + files.length) % files.length;
    setPage(([cur]) => [next, d ?? (next > cur ? 1 : -1)]);
  }, []);

  const slide = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { clipPath: d > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }),
    center: reduce ? { opacity: 1 } : { clipPath: "inset(0 0% 0 0%)" },
    exit: (d: number) => (reduce ? { opacity: 0 } : { x: `${d * -12}%`, opacity: 0, scale: 0.94 }),
  };
  const inner = {
    enter: reduce ? {} : { scale: 1.3 },
    center: { scale: 1 },
    exit: {},
  };

  return (
    <section id="moments" className="max-w-7xl mx-auto px-6 py-20">
      <SplitText text="Hobbies & Moments" className="text-2xl md:text-3xl font-bold tracking-tight mb-3" delay={50} duration={1.25} ease="power3.out" splitType="chars" from={{ opacity: 0, y: 40 }} to={{ opacity: 1, y: 0 }} threshold={0.1} rootMargin="-50px" textAlign="inherit" tag="h2" />
      <p className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">Drag the picture sideways, or use the arrows, keys or thumbnails.</p>

      <div
        className="mx-auto max-w-3xl"
        role="region"
        aria-roledescription="carousel"
        aria-label="Hobbies and moments photos"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1, 1);
          if (e.key === "ArrowLeft") go(index - 1, -1);
        }}
      >
        <motion.div
          className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-zinc-200 shadow-xl dark:border-zinc-800 sm:aspect-[16/10]"
          animate={{ backgroundColor: tints[index % tints.length] }}
          transition={{ duration: 0.8 }}
        >
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={index}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduce ? 0.2 : 0.9, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.3}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80 || info.velocity.x < -500) go(index + 1, 1);
                else if (info.offset.x > 80 || info.velocity.x > 500) go(index - 1, -1);
              }}
              className="absolute inset-0 cursor-grab p-4 active:cursor-grabbing sm:p-6"
            >
              <motion.div variants={inner} transition={{ duration: reduce ? 0 : 1.3, ease: [0.22, 1, 0.36, 1] }} className="relative h-full w-full">
                <Image src={src(index)} alt={`Photo ${index + 1} of ${files.length} from my hobbies and moments`} fill sizes="(max-width: 768px) 100vw, 768px" draggable={false} priority={index === 0} className="select-none rounded-2xl object-contain drop-shadow-2xl" />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {([-1, 1] as const).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => go(index + step, step)}
              aria-label={step === 1 ? "Next photo" : "Previous photo"}
              className={`absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow-md transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${step === 1 ? "right-3" : "left-3"}`}
            >
              {step === 1 ? <ChevronRight className="h-5 w-5" aria-hidden="true" /> : <ChevronLeft className="h-5 w-5" aria-hidden="true" />}
            </button>
          ))}
          <span className="sr-only" aria-live="polite">Photo {index + 1} of {files.length}</span>
        </motion.div>

        <div className="mt-4 flex items-center gap-3">
          <span aria-hidden="true" className="w-12 shrink-0 text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">{String(index + 1).padStart(2, "0")} / {String(files.length).padStart(2, "0")}</span>
          <div className="flex flex-1 gap-2 overflow-x-auto py-1">
            {files.map((f, i) => (
              <button
                key={f}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={`relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition ${i === index ? "border-zinc-900 dark:border-zinc-200" : "border-transparent opacity-60 hover:opacity-100"}`}
              >
                <Image src={src(i)} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
