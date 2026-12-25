"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Terminal from "./terminal/Terminal";
import PortfolioGUI from "./portfolio/PortfolioGUI";
import Loader from "./Loader";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type ViewMode = "terminal" | "transition" | "gui" | "redirect";

// Where v1 and v3 live. The terminal only passes the number, never a URL.
const VERSION_URLS: Record<1 | 3, string> = {
  1: "https://ganathavinash.me/PortFolio_GR/",
  3: "https://deskfolio-gr.vercel.app/",
};
const VERSION_NAMES: Record<1 | 3, string> = { 1: "v1, the original portfolio", 3: "v3, Deskfolio" };

export default function MainApp() {
  const [viewMode, setViewMode] = useState<ViewMode | "loading">("loading");
  const [redirectTo, setRedirectTo] = useState<1 | 3 | null>(null);

  useEffect(() => {
    const hasSkipped = sessionStorage.getItem("portfolio_cli_skipped");
    if (hasSkipped) {
      setViewMode("gui");
    } else {
      setViewMode("terminal");
    }
  }, []);

  useEffect(() => {
    if (viewMode === "gui") {
      // Force GSAP ScrollTrigger to recalculate positions after layout expands
      // We must call it explicitly because window dimensions don't technically change
      setTimeout(() => {
        ScrollTrigger.refresh(true);
      }, 100);
      setTimeout(() => {
        ScrollTrigger.refresh(true);
      }, 500);
    }
  }, [viewMode]);

  // Loading screen first, then leave for the other version.
  useEffect(() => {
    if (viewMode !== "redirect" || !redirectTo) return;
    const t = setTimeout(() => window.location.assign(VERSION_URLS[redirectTo]), 2200);
    return () => clearTimeout(t);
  }, [viewMode, redirectTo]);

  if (viewMode === "loading") {
    return (
      <div className="flex w-full min-h-screen items-center justify-center bg-white dark:bg-zinc-950">
        <Loader />
      </div>
    );
  }

  return (
    <div className={`relative w-full min-h-screen overflow-x-hidden bg-background text-foreground ${viewMode !== 'gui' ? 'h-screen overflow-hidden' : ''}`}>
      {/* Pre-mount GUI in background to prevent 3D initialization lag */}
      <div 
        className={`${viewMode === 'gui' ? 'relative' : 'absolute inset-0'} z-10 w-full min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 transition-opacity duration-1000 ease-out`}
        style={{
          opacity: viewMode === "gui" ? 1 : 0,
          pointerEvents: viewMode === "gui" ? "auto" : "none"
        }}
      >
        <PortfolioGUI />
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "terminal" && (
          <motion.div
            key="terminal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          >
            <Terminal onLaunch={() => {
              sessionStorage.setItem("portfolio_cli_skipped", "true");
              setViewMode("transition");
            }} onRedirect={(version) => {
              setRedirectTo(version);
              setViewMode("redirect");
            }} />
          </motion.div>
        )}

        {viewMode === "redirect" && redirectTo && (
          <motion.div
            key="redirect"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white dark:bg-zinc-950"
          >
            <Loader label={`Taking you to ${VERSION_NAMES[redirectTo]}`} />
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Taking you to {VERSION_NAMES[redirectTo]}</p>
          </motion.div>
        )}

        {viewMode === "transition" && (
          <motion.div
            key="transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-white dark:bg-zinc-950"
            onAnimationComplete={() => {
              setTimeout(() => setViewMode("gui"), 1500);
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col items-center"
            >
              <Loader label="Initializing interface" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
