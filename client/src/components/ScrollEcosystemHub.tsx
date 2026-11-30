import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Cpu,
  GraduationCap,
  ShieldCheck,
  Wrench,
  Utensils,
  Archive,
  Zap,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const NODES = [
  {
    id: 'students',
    label: 'Students',
    sub: '30s Ticket & Gate Pass',
    icon: GraduationCap,
    posClass: 'md:top-[6%] md:left-[6%]',
    line: { x1: 450, y1: 230, x2: 170, y2: 75 },
    accent: 'bg-nb-sage',
  },
  {
    id: 'warden',
    label: 'Warden Console',
    sub: '1-Click Dispatch & Radar',
    icon: ShieldCheck,
    posClass: 'md:top-[6%] md:right-[6%]',
    line: { x1: 450, y1: 230, x2: 730, y2: 75 },
    accent: 'bg-nb-yellow',
  },
  {
    id: 'staff',
    label: 'Maintenance Staff',
    sub: 'Mobile Job Queue',
    icon: Wrench,
    posClass: 'md:top-[42%] md:left-[2%]',
    line: { x1: 450, y1: 230, x2: 135, y2: 230 },
    accent: 'bg-white',
  },
  {
    id: 'ai',
    label: 'AI Triage Engine',
    sub: 'Naive Bayes + Ridge ETA',
    icon: Cpu,
    posClass: 'md:top-[42%] md:right-[2%]',
    line: { x1: 450, y1: 230, x2: 765, y2: 230 },
    accent: 'bg-nb-yellow',
  },
  {
    id: 'mess',
    label: 'Mess & Notices',
    sub: '7-Day Menu & Alerts',
    icon: Utensils,
    posClass: 'md:bottom-[6%] md:left-[6%]',
    line: { x1: 450, y1: 230, x2: 170, y2: 385 },
    accent: 'bg-white',
  },
  {
    id: 'vault',
    label: 'Digital Vault',
    sub: 'Rooms, Fees & Gate Logs',
    icon: Archive,
    posClass: 'md:bottom-[6%] md:right-[6%]',
    line: { x1: 450, y1: 230, x2: 730, y2: 385 },
    accent: 'bg-nb-sage',
  },
];

export default function ScrollEcosystemHub() {
  const sectionRef = useRef<HTMLElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current || !coreRef.current) return;

      gsap.set(coreRef.current, {
        scale: 0.75,
        backgroundColor: '#f4f4f5',
        boxShadow: '4px 4px 0px 0px #000000',
      });

      lineRefs.current.forEach((line) => {
        if (!line) return;
        const length = line.getTotalLength ? line.getTotalLength() : 320;
        gsap.set(line, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      });

      nodeRefs.current.forEach((node) => {
        if (!node) return;
        gsap.set(node, {
          opacity: 0.55,
          scale: 0.92,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          end: 'bottom 65%',
          scrub: 1,
        },
      });

      tl.to(
        coreRef.current,
        {
          scale: 1.15,
          backgroundColor: '#ffe17c',
          boxShadow: '8px 8px 0px 0px #000000',
          duration: 0.4,
          ease: 'power2.out',
        },
        0
      );

      lineRefs.current.forEach((line, idx) => {
        if (!line) return;
        tl.to(
          line,
          {
            strokeDashoffset: 0,
            duration: 0.35,
            ease: 'none',
          },
          0.15 + idx * 0.08
        );
      });

      nodeRefs.current.forEach((node, idx) => {
        if (!node) return;
        tl.to(
          node,
          {
            opacity: 1,
            scale: 1,
            duration: 0.25,
            ease: 'back.out(1.4)',
          },
          0.35 + idx * 0.08
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="bg-white border-t-2 border-black py-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block bg-nb-charcoal text-nb-yellow px-4 py-1.5 border-2 border-black rounded-xl text-xs font-bold uppercase tracking-wider mb-4">
            Unified Hostel Architecture
          </span>
          <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-black mb-4">
            One Central Core. Six Live Modules.
          </h2>
          <p className="font-body text-base sm:text-lg text-black/80">
            Scroll to watch HostelOS synchronize students, wardens, technicians, AI triage, mess
            operations, and digital gate logs into a single real-time command loop.
          </p>
        </div>

        {/* Desktop Radial Hub + SVG Connectors */}
        <div className="relative md:h-[460px] max-w-5xl mx-auto flex flex-col items-center justify-center gap-6">
          <svg
            viewBox="0 0 900 460"
            className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {NODES.map((node, idx) => (
              <line
                key={node.id}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                x1={node.line.x1}
                y1={node.line.y1}
                x2={node.line.x2}
                y2={node.line.y2}
                stroke="#000000"
                strokeWidth="2"
              />
            ))}
          </svg>

          {/* Central HostelOS Core */}
          <div
            ref={coreRef}
            data-cursor="CORE"
            className="relative z-10 w-52 h-40 border-2 border-black rounded-2xl flex flex-col items-center justify-center p-5 text-center"
          >
            <div className="w-11 h-11 bg-black rounded-xl flex items-center justify-center mb-2">
              <Zap className="w-6 h-6 text-nb-yellow" />
            </div>
            <div className="font-heading text-2xl font-extrabold tracking-tighter text-black">
              HostelOS Core
            </div>
            <div className="font-body text-xs font-bold text-black/80 mt-0.5">
              MERN + Real-Time AI
            </div>
          </div>

          {/* 6 Surrounding Node Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:block">
            {NODES.map((node, idx) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.id}
                  ref={(el) => {
                    nodeRefs.current[idx] = el;
                  }}
                  data-cursor="INSPECT"
                  className={`md:absolute ${node.posClass} z-10 ${node.accent} border-2 border-black rounded-xl p-4 nb-shadow-sm md:w-56 flex items-center gap-3`}
                >
                  <div className="w-10 h-10 bg-black text-nb-yellow rounded-lg flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-heading text-base font-extrabold tracking-tighter text-black leading-tight">
                      {node.label}
                    </div>
                    <div className="font-body text-xs text-black/80 mt-0.5">
                      {node.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
