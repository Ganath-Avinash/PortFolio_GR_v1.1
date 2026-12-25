"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface TerminalProps {
  onLaunch: () => void;
  // v1 and v3 live on other sites, so MainApp shows the loading screen and redirects.
  onRedirect: (version: 1 | 3) => void;
}

interface LogEntry {
  id: string;
  type: "input" | "output" | "system";
  content: React.ReactNode;
}

const BOOT_SEQUENCE = [
  "Initializing Portfolio...",
  "Loading Projects...",
  "Loading Research Profile...",
  "Loading Certifications...",
  "Loading Experience...",
  "System Ready.",
];

export default function Terminal({ onLaunch, onRedirect }: TerminalProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isBooting, setIsBooting] = useState(true);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [welcomeLogs, setWelcomeLogs] = useState<LogEntry[]>([]);
  const [choosing, setChoosing] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setTheme, theme } = useTheme();

  useEffect(() => {
    // Focus input when clicking anywhere on the terminal window
    const handleWindowClick = () => {
      inputRef.current?.focus();
    };
    window.addEventListener("click", handleWindowClick);
    return () => window.removeEventListener("click", handleWindowClick);
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [logs, welcomeLogs]);

  useEffect(() => {
    let delay = 0;
    const timeouts: NodeJS.Timeout[] = [];

    BOOT_SEQUENCE.forEach((msg, index) => {
      delay += msg.includes("System Ready") ? 1000 : Math.random() * 400 + 200;
      const t = setTimeout(() => {
        setWelcomeLogs((prev) => [
          ...prev,
          { id: `boot-${index}`, type: "system", content: msg },
        ]);
        if (index === BOOT_SEQUENCE.length - 1) {
          setTimeout(() => {
            setWelcomeLogs((prev) => [
              ...prev,
              {
                id: "welcome",
                type: "system",
                content: (
                  <div className="mt-8 mb-4 space-y-1">
                    <p>Welcome to the Ganath Avinash's Portfolio</p>
                    <p>Type "help" to begin.</p>
                    <p className="mt-2 text-blue-400">To launch the graphical portfolio interface enter:</p>
                    <p className="text-blue-400 font-bold">gui</p>
                  </div>
                ),
              },
            ]);
            setIsBooting(false);
          }, 500);
        }
      }, delay);
      timeouts.push(t);
    });

    return () => timeouts.forEach(clearTimeout);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleCommand(inputValue);
      setInputValue("");
      setHistoryIndex(-1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const nextIndex = historyIndex < history.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(nextIndex);
        setInputValue(history[history.length - 1 - nextIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInputValue(history[history.length - 1 - nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInputValue("");
      }
    }
  };

  const handleCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim().toLowerCase();
    
    if (!trimmedCmd) return;

    setHistory((prev) => [...prev, cmd]);

    setLogs((prev) => [
      ...prev,
      { id: `in-${Date.now()}`, type: "input", content: (
        <div className="flex gap-2">
          <span className="text-cyan-400 font-bold shrink-0">ganath:~$</span>
          <span>{cmd}</span>
        </div>
      ) },
    ]);

    let output: React.ReactNode = "";

    // "v1", "v2", "v3" always work. A bare "1", "2" or "3" works right after "gui".
    const pick = trimmedCmd.replace(/^v/, "");
    if (["1", "2", "3"].includes(pick) && (choosing || trimmedCmd.startsWith("v"))) {
      setChoosing(false);
      const version = Number(pick) as 1 | 2 | 3;
      const note: Record<number, string> = {
        1: "Taking you to v1, the original portfolio...",
        2: "Preparing Portfolio Interface (v2)...",
        3: "Taking you to v3, Deskfolio...",
      };
      setLogs((prev) => [
        ...prev,
        { id: `out-${Date.now()}`, type: "system", content: <span className="text-green-400">{note[version]}</span> },
      ]);
      setTimeout(() => (version === 2 ? onLaunch() : onRedirect(version)), 800);
      return;
    }
    if (choosing) setChoosing(false);

    switch (trimmedCmd) {
      case "help":
        output = (
          <div className="space-y-1 text-zinc-300">
            <p>Available commands:</p>
            <div className="grid grid-cols-[80px_1fr] gap-x-4 max-w-2xl">
              <span className="text-blue-400">help</span><span>Show this help message</span>
              <span className="text-blue-400">about</span><span>About Ganath Avinash G R</span>
              <span className="text-blue-400">skills</span><span>List technical skills</span>
              <span className="text-blue-400">projects</span><span>View featured projects</span>
              <span className="text-blue-400">clear</span><span>Clear the terminal output</span>
              <span className="text-green-400 font-bold">gui</span><span>Choose a version and launch it</span>
              <span className="text-blue-400">v1</span><span>Open v1, the oldest (see how I have grown)</span>
              <span className="text-blue-400">v2</span><span>Open v2, this one (preferred)</span>
              <span className="text-blue-400">v3</span><span>Open v3, Deskfolio (preferred)</span>
            </div>
          </div>
        );
        break;
      case "about":
        output = (
          <div className="space-y-1">
            <p className="text-xl font-bold text-white">Ganath Avinash G R</p>
            <p className="text-zinc-400">Computer Science Engineer</p>
            <p className="text-zinc-400">AI Integration Enthusiast</p>
            <p className="text-zinc-400">Full Stack Developer</p>
            <p className="text-zinc-400">IEEE Research Member</p>
          </div>
        );
        break;
      case "skills":
        output = (
          <div className="space-y-2">
            <p>Technical Skills:</p>
            <div className="pl-4 border-l-2 border-zinc-800 space-y-1">
              <p><span className="text-blue-400">AI & ML:</span> TensorFlow, PyTorch, OpenCV, LangChain</p>
              <p><span className="text-blue-400">Frontend:</span> React, Next.js, Tailwind CSS</p>
              <p><span className="text-blue-400">Backend:</span> Node.js, Express.js</p>
              <p><span className="text-blue-400">Languages:</span> Python, Java, C, JavaScript</p>
            </div>
          </div>
        );
        break;
      case "projects":
        output = (
          <div className="space-y-2">
            <p>Featured Projects:</p>
            <div className="pl-4 border-l-2 border-zinc-800 space-y-2 text-zinc-300">
              <p>1. Assets Management <span className="text-zinc-500">(Web-based IT asset tracking)</span></p>
              <p>2. CIRA <span className="text-zinc-500">(Student growth platform for the placement team)</span></p>
              <p>3. Qrious <span className="text-zinc-500">(AI quantum computing learning platform)</span></p>
              <p>4. ESP32 Console <span className="text-zinc-500">(Handheld retro gaming console)</span></p>
              <p>5. PrepLens <span className="text-zinc-500">(Step through Python and SQL, line by line)</span></p>
              <p>6. Secret Santa (AWS) <span className="text-zinc-500">(Gift exchange with quiet dropout repair)</span></p>
              <p className="text-blue-400 italic pt-2">Type 'gui' to see detailed project cards.</p>
            </div>
          </div>
        );
        break;
      case "clear":
        setLogs([]); // Only clears the commands, not the welcome boot sequence
        return;
      case "gui":
        setChoosing(true);
        output = (
          <div className="space-y-1">
            <p className="text-green-400">Which version do you want to see?</p>
            <div className="grid grid-cols-[24px_32px_1fr] gap-x-3 max-w-2xl">
              <span className="text-cyan-400 font-bold">1</span><span className="text-blue-400">v1</span><span>The oldest. See how I have grown over the years</span>
              <span className="text-cyan-400 font-bold">2</span><span className="text-blue-400">v2</span><span><span className="text-green-400">Preferred.</span> This one, the latest</span>
              <span className="text-cyan-400 font-bold">3</span><span className="text-blue-400">v3</span><span><span className="text-green-400">Preferred.</span> Deskfolio, a notebook on a desk</span>
            </div>
            <p className="text-zinc-400 pt-1">Versions 2 and 3 are the updated ones I recommend. Version 1 is there to show the journey. Type 1, 2 or 3.</p>
          </div>
        );
        break;
      default:
        output = <span className="text-red-400">Command not found: {trimmedCmd}. Type 'help' for available commands.</span>;
    }

    setLogs((prev) => [
      ...prev,
      { id: `out-${Date.now()}`, type: "output", content: output },
    ]);
  };

  return (
    <div className="w-full max-w-4xl h-[70vh] bg-[#1e1e1e] rounded-xl shadow-2xl flex flex-col overflow-hidden text-zinc-300 font-mono text-sm sm:text-base border border-zinc-800 relative z-10">
      {/* Mac Window Header */}
      <div className="h-10 bg-[#2d2d2d] flex items-center px-4 shrink-0 border-b border-black/20">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <span className="text-zinc-400 text-xs font-sans absolute left-1/2 -translate-x-1/2">
          Terminal
        </span>
      </div>

      {/* Terminal Content */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 selection:bg-blue-500/30 selection:text-white"
      >
        <div className="flex flex-col space-y-2">
          {/* Boot sequence always stays visible */}
          {welcomeLogs.map((log) => (
            <div key={log.id} className="leading-relaxed">
              {log.content}
            </div>
          ))}

          {/* User typed commands and outputs */}
          {logs.map((log) => (
            <div key={log.id} className="leading-relaxed">
              {log.content}
            </div>
          ))}
          
          {/* Active Input Line */}
          {!isBooting && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-cyan-400 font-bold shrink-0">ganath:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border-none outline-none text-zinc-300 w-full"
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
