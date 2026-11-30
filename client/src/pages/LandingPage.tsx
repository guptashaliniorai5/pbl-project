import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts';
import {
  ArrowRight,
  Bot,
  Check,
  ClipboardList,
  Github,
  Globe,
  Linkedin,
  Mail,
  Radar,
  ShieldAlert,
  Sparkles,
  Star,
  Ticket,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ScrollEcosystemHub from '../components/ScrollEcosystemHub';
import InteractiveModuleDeck from '../components/InteractiveModuleDeck';
import LiveAIComplaintWizard from '../components/LiveAIComplaintWizard';
import DigitalHostelVault from '../components/DigitalHostelVault';
import ClassDemoSection from '../components/ClassDemoSection';

const HERO_TEXT = 'Fix Hostel Chaos In 30 Seconds.';
const CHAOS_START = HERO_TEXT.indexOf('Chaos');
const CHAOS_END = CHAOS_START + 'Chaos'.length;

const CHART_PREVIEW_DATA = [
  { day: 'Mon', resolved: 8 },
  { day: 'Tue', resolved: 12 },
  { day: 'Wed', resolved: 9 },
  { day: 'Thu', resolved: 15 },
  { day: 'Fri', resolved: 11 },
  { day: 'Sat', resolved: 14 },
];

const FEATURES = [
  {
    title: 'Digital Complaints',
    desc: 'File electrical, plumbing, Wi-Fi, or sanitation tickets in 30 seconds with live status milestones.',
    icon: Ticket,
  },
  {
    title: 'Real-Time AI Triage',
    desc: 'Naive Bayes + Ridge Regression predicts category, priority, staff role, and resolution ETA as you type.',
    icon: Bot,
  },
  {
    title: 'Warden Command Desk',
    desc: '1-click technician dispatch, block-wise heatmaps, and zero paper register bottlenecks.',
    icon: ShieldAlert,
  },
  {
    title: 'Smart Mess Hub',
    desc: '7-day interactive Indian hostel menu with meal-by-meal star ratings and AI menu optimization.',
    icon: Utensils,
  },
  {
    title: 'Notice & Gate Logs',
    desc: 'Pinned official notices plus digital entry, exit, and visitor logs with instant warden sign-off.',
    icon: ClipboardList,
  },
  {
    title: 'Predictive Fault Radar',
    desc: 'Detects recurring block + floor anomalies before they escalate into exam-week outages.',
    icon: Radar,
  },
];

const COMPARISON_ROWS = [
  {
    metric: 'Complaint Filing Time',
    paper: '15–25 min office visit',
    legacy: '5–8 min clunky form',
    hostelos: '30 seconds + AI auto-fill',
  },
  {
    metric: 'AI Priority & ETA',
    paper: 'None',
    legacy: 'Manual tagging',
    hostelos: 'Real-time ML (<15ms)',
  },
  {
    metric: 'Predictive Fault Radar',
    paper: 'None',
    legacy: 'Static spreadsheets',
    hostelos: '14-day repeat cluster alerts',
  },
  {
    metric: 'Technician Dispatch',
    paper: 'Phone calls & registers',
    legacy: 'Multi-step approval',
    hostelos: '1-click auto-matched staff',
  },
  {
    metric: 'Mess Feedback Loop',
    paper: 'Suggestion box',
    legacy: 'Not included',
    hostelos: 'Live meal ratings + AI advisor',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Logged a Block B voltage surge from my phone at 10 PM—AI flagged it Critical and Ramesh ji fixed the MCB before morning labs.',
    name: 'Aryan Sharma',
    role: 'B.Tech CSE (DS) · Block B, Room 204',
  },
  {
    quote:
      'Our paper register pile vanished in week one. The Floor 3 Wi-Fi radar caught a failing PoE switch before end-sem exams started.',
    name: 'Dr. Rajeshwar Verma',
    role: 'Chief Hostel Warden · NIET Campus',
  },
  {
    quote:
      'No more illegible slips or guessing room numbers. My mobile queue shows exact block, fault type, and one-tap completion.',
    name: 'Vikram Singh',
    role: 'Network Technician · IT Maintenance',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [typedCount, setTypedCount] = useState(0);
  const marqueeRef = useRef<HTMLDivElement>(null);

  // 50ms-per-character typing animation
  useEffect(() => {
    if (typedCount >= HERO_TEXT.length) return;
    const timer = window.setTimeout(() => {
      setTypedCount((c) => c + 1);
    }, 50);
    return () => window.clearTimeout(timer);
  }, [typedCount]);

  // Smooth GSAP marquee inside gsap.context()
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!marqueeRef.current) return;
      gsap.to(marqueeRef.current, {
        xPercent: -50,
        repeat: -1,
        duration: 28,
        ease: 'none',
      });
    });
    return () => ctx.revert();
  }, []);

  const visibleText = HERO_TEXT.slice(0, typedCount);

  const renderTypedHeadline = () => {
    const before = visibleText.slice(0, Math.min(typedCount, CHAOS_START));
    const chaosPart =
      typedCount > CHAOS_START
        ? visibleText.slice(CHAOS_START, Math.min(typedCount, CHAOS_END))
        : '';
    const after = typedCount > CHAOS_END ? visibleText.slice(CHAOS_END) : '';

    return (
      <>
        <span>{before}</span>
        {chaosPart && (
          <span
            style={{
              WebkitTextStroke: '2px #000000',
              color: 'transparent',
            }}
          >
            {chaosPart}
          </span>
        )}
        <span>{after}</span>
        <span
          className="inline-block w-3 sm:w-4 h-10 sm:h-14 bg-black ml-1 align-middle animate-pulse"
          aria-hidden="true"
        />
      </>
    );
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="bg-nb-yellow nb-dots pt-28 pb-20 px-4 sm:px-6 lg:px-8 border-b-2 border-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 bg-white border-2 border-black rounded-full px-4 py-1.5 nb-shadow-sm mb-6">
              <Sparkles className="w-4 h-4 text-black" />
              <span className="font-body text-xs sm:text-sm font-bold uppercase tracking-wide">
                NEW: Real-Time AI Maintenance Triage 2.0
              </span>
            </div>

            <h1 className="font-heading text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tighter text-black leading-[0.98] min-h-[150px] sm:min-h-[210px]">
              {renderTypedHeadline()}
            </h1>

            <p className="font-body text-base sm:text-lg text-black/85 mt-5 max-w-xl leading-relaxed">
              Replace handwritten paper registers and endless warden office queues with 30-second
              digital ticket filing, instant ML auto-triage, and live repair tracking built for
              modern Indian hostels.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                data-cursor="TRY AI"
                className="nb-btn font-heading font-extrabold text-base flex items-center gap-2"
              >
                Try Live AI Triage
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                data-cursor="OPEN VAULT"
                className="bg-white text-black px-7 py-4 border-2 border-black rounded-xl font-heading font-extrabold text-base shadow-[4px_4px_0px_0px_#000000] transition-all duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
              >
                Explore Dashboards
              </button>
            </div>
          </div>

          {/* Right Column: Browser Mockup Dashboard */}
          <div className="lg:col-span-6">
            <div
              data-cursor="INSPECT"
              className="bg-white border-2 border-black rounded-2xl shadow-[12px_12px_0px_0px_#000000] overflow-hidden"
            >
              {/* Black Browser Header Bar */}
              <div className="bg-black px-4 py-3 flex items-center justify-between border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ff5f57] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#febc2e] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#28c840] inline-block" />
                </div>
                <div className="bg-nb-dark text-white/90 font-body text-xs px-3 py-1 rounded-lg border border-white/20">
                  app.hostelos.in/warden-console
                </div>
                <div className="text-nb-yellow font-heading text-xs font-bold">LIVE</div>
              </div>

              {/* Mockup Body */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-nb-sage border-2 border-black rounded-xl p-3">
                    <div className="font-body text-[11px] font-bold uppercase text-black/75">
                      Active Tickets
                    </div>
                    <div className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tighter text-black mt-1">
                      08
                    </div>
                  </div>
                  <div className="bg-nb-yellow border-2 border-black rounded-xl p-3">
                    <div className="font-body text-[11px] font-bold uppercase text-black/75">
                      Paperwork Saved
                    </div>
                    <div className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tighter text-black mt-1">
                      90%
                    </div>
                  </div>
                  <div className="bg-nb-charcoal border-2 border-black rounded-xl p-3 text-white">
                    <div className="font-body text-[11px] font-bold uppercase text-nb-sage">
                      AI ETA Avg
                    </div>
                    <div className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tighter text-nb-yellow mt-1">
                      4.2h
                    </div>
                  </div>
                </div>

                {/* Recharts Resolution Preview */}
                <div className="bg-nb-muted border-2 border-black rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-heading text-sm font-extrabold tracking-tighter">
                      Weekly Ticket Resolution Velocity
                    </span>
                    <span className="bg-black text-nb-yellow text-[10px] font-bold px-2 py-0.5 rounded-lg">
                      +38% FASTER
                    </span>
                  </div>
                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={CHART_PREVIEW_DATA}>
                        <XAxis
                          dataKey="day"
                          tick={{ fill: '#000000', fontSize: 11, fontWeight: 700 }}
                          axisLine={{ stroke: '#000000', strokeWidth: 2 }}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: '#ffe17c', opacity: 0.35 }}
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '2px solid #000000',
                            borderRadius: '10px',
                            boxShadow: '4px 4px 0px #000000',
                            fontSize: '12px',
                            fontWeight: 700,
                          }}
                        />
                        <Bar
                          dataKey="resolved"
                          fill="#171e19"
                          stroke="#000000"
                          strokeWidth={2}
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Live AI Triage Strip */}
                <div className="bg-nb-charcoal text-white border-2 border-black rounded-xl p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-heading text-xs font-bold text-nb-yellow uppercase">
                      AI Anomaly Alert · Block B
                    </div>
                    <div className="font-body text-xs text-white/90 mt-0.5">
                      8 electrical surge tickets detected — preventive stabilizer check queued.
                    </div>
                  </div>
                  <span className="bg-nb-yellow text-black font-heading text-xs font-extrabold px-3 py-1.5 rounded-lg border-2 border-black shrink-0">
                    RISK 92%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SOCIAL PROOF MARQUEE */}
      <section className="bg-nb-charcoal border-b-2 border-black py-5 overflow-hidden">
        <div className="flex whitespace-nowrap w-max" ref={marqueeRef}>
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-8 px-4 font-heading text-xl sm:text-2xl font-extrabold tracking-tighter text-nb-sage/50"
            >
              <span>NIET GREATER NOIDA</span>
              <span>•</span>
              <span>SMART CAMPUS PILOT</span>
              <span>•</span>
              <span>SDG 4 QUALITY EDUCATION</span>
              <span>•</span>
              <span>SDG 9 INNOVATION</span>
              <span>•</span>
              <span>SDG 11 SUSTAINABLE COMMUNITIES</span>
              <span>•</span>
              <span>STARTUP INDIA</span>
              <span>•</span>
              <span>ZERO PAPERWORK</span>
              <span>•</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. PROBLEM VS SOLUTION */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Why Hostels Still Run On Guesswork
            </h2>
            <p className="font-body text-black/75 mt-3">
              Side-by-side comparison of legacy paper workflows versus HostelOS automation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Card A: Old Hostel Reality */}
            <div className="bg-nb-muted border-2 border-dashed border-[#a1a1aa] rounded-3xl p-8 opacity-70">
              <div className="inline-block bg-white border-2 border-[#a1a1aa] rounded-xl px-3 py-1 font-heading text-xs font-extrabold uppercase mb-4">
                Old Hostel Reality
              </div>
              <h3 className="font-heading text-3xl font-extrabold tracking-tighter text-black mb-6">
                Manual Registers & Delays
              </h3>
              <ul className="space-y-4">
                {[
                  'Handwritten complaint registers lost or ignored',
                  'Days-long repair waits with zero escalation',
                  'Scattered WhatsApp notices buried in group chats',
                  'Zero visibility on whether a technician was assigned',
                  'Endless warden office queues for basic approvals',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 font-body text-base text-black">
                    <span className="w-6 h-6 bg-white border-2 border-[#a1a1aa] rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-4 h-4 text-black" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Card B: HostelOS Solution */}
            <div
              data-cursor="UPGRADE"
              className="bg-nb-yellow border-2 border-black rounded-3xl p-8 nb-shadow-md"
            >
              <div className="inline-block bg-black text-nb-yellow border-2 border-black rounded-xl px-3 py-1 font-heading text-xs font-extrabold uppercase mb-4">
                HostelOS Solution
              </div>
              <h3 className="font-heading text-3xl font-extrabold tracking-tighter text-black mb-6">
                30-Second Smart Operations
              </h3>
              <ul className="space-y-4">
                {[
                  '30-second ticket filing from mobile or desktop',
                  'Live Submitted → Assigned → In Progress → Resolved tracker',
                  'AI auto-triage predicting category, priority, and ETA',
                  'Centralized 7-day mess menu with live student ratings',
                  '1-click warden technician dispatch & repeat-fault radar',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 font-body text-base text-black">
                    <span className="w-6 h-6 bg-black text-nb-yellow border-2 border-black rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4" />
                    </span>
                    <span className="font-bold">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. GSAP SCROLL-TRIGGERED CENTRAL HUB CONNECTOR */}
      <ScrollEcosystemHub />

      {/* 5. FEATURE GRID */}
      <section
        id="features"
        className="bg-nb-yellow nb-dots border-y-2 border-black py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block bg-white border-2 border-black rounded-xl px-4 py-1 font-heading text-xs font-extrabold uppercase mb-4 nb-shadow-sm">
              6 Core Modules
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Everything Your Hostel Needs. Zero Bloat.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  data-cursor="EXPLORE"
                  className="group bg-white border-2 border-black rounded-2xl p-6 nb-shadow-sm transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="w-16 h-16 bg-nb-sage group-hover:bg-nb-yellow border-2 border-black rounded-xl flex items-center justify-center mb-5 transition-colors duration-200">
                    <Icon className="w-7 h-7 text-black" />
                  </div>
                  <h3 className="font-heading text-2xl font-extrabold tracking-tighter text-black mb-2">
                    {feat.title}
                  </h3>
                  <p className="font-body text-sm text-black/80 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5B. INTERACTIVE MODULE DECK (GSAP 3D CardSwap) */}
      <InteractiveModuleDeck />

      {/* 5C. LIVE AI TRIAGE SANDBOX (AnimatedStepper) */}
      <section className="bg-nb-yellow nb-dots border-b-2 border-black py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-block bg-nb-charcoal text-nb-yellow px-4 py-1 rounded-xl font-heading text-xs font-extrabold uppercase mb-3">
              Interactive AI Sandbox
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
              Test Real-Time Complaint Triage Live
            </h2>
          </div>
          <LiveAIComplaintWizard isSandbox={true} />
        </div>
      </section>

      {/* 5D. DIGITAL HOSTEL VAULT (InteractiveFolder) */}
      <section className="bg-nb-muted border-b-2 border-black py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <DigitalHostelVault onSelectFolder={() => navigate('/login')} />
        </div>
      </section>

      {/* 6. HOW IT WORKS (DARK MODE) */}
      <section id="live-ai" className="bg-nb-charcoal text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block bg-nb-dark text-nb-yellow border-2 border-nb-yellow rounded-xl px-4 py-1 font-heading text-xs font-extrabold uppercase mb-4">
              How It Works
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-white">
              From Broken Fan To Verified Fix In 3 Steps
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
            {/* Horizontal #272727 connector line on desktop */}
            <div
              className="hidden md:block absolute top-12 left-[16%] right-[16%] h-1 bg-nb-dark z-0"
              aria-hidden="true"
            />

            {[
              {
                num: '01',
                title: 'File & AI Auto-Triage',
                desc: 'Student types the issue; our Naive Bayes + Ridge model predicts category, urgency, ETA, and safety tip in under 15ms.',
                circleClass: 'bg-nb-sage border-4 border-nb-sage text-black',
              },
              {
                num: '02',
                title: '1-Click Warden Dispatch',
                desc: 'Warden reviews prioritized tickets and dispatches the matched Electrician, Plumber, Network Tech, or Housekeeping.',
                circleClass: 'bg-nb-yellow border-4 border-nb-yellow text-black',
              },
              {
                num: '03',
                title: 'Live Track to Resolved',
                desc: 'Technician updates job progress on mobile while students see every timestamped milestone until Verified Resolved.',
                circleClass: 'bg-white border-4 border-white text-black',
              },
            ].map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center text-center">
                <div
                  className={`w-24 h-24 rounded-full flex items-center justify-center font-heading text-3xl font-extrabold tracking-tighter mb-6 ${step.circleClass}`}
                >
                  {step.num}
                </div>
                <h3 className="font-heading text-2xl font-extrabold tracking-tighter text-white mb-2">
                  {step.title}
                </h3>
                <p className="font-body text-sm text-nb-sage leading-relaxed max-w-xs">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6B. INTERACTIVE LIVE CLASS DEMO */}
      <ClassDemoSection />

      {/* 7. USE CASE PERSONAS */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8 border-b-2 border-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Built For Every Hostel Stakeholder
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Sage */}
            <div className="bg-nb-sage border-2 border-black rounded-2xl p-7 nb-shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-block bg-white border-2 border-black rounded-full px-3 py-1 font-heading text-xs font-extrabold uppercase mb-4">
                  Students
                </span>
                <h3 className="font-heading text-3xl font-extrabold tracking-tighter text-black mb-3">
                  Hostel Students
                </h3>
                <p className="font-body text-sm text-black/85 leading-relaxed">
                  File complaints in 30 seconds, track live repair timelines, rate daily mess meals,
                  and request digital gate passes without standing in office lines.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                data-cursor="STUDENT"
                className="mt-6 bg-white text-black px-5 py-3 border-2 border-black rounded-xl font-heading font-bold text-sm nb-shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
              >
                Open Student Portal →
              </button>
            </div>

            {/* Card 2: Yellow */}
            <div className="bg-nb-yellow border-2 border-black rounded-2xl p-7 nb-shadow-md flex flex-col justify-between">
              <div>
                <span className="inline-block bg-white border-2 border-black rounded-full px-3 py-1 font-heading text-xs font-extrabold uppercase mb-4">
                  Administration
                </span>
                <h3 className="font-heading text-3xl font-extrabold tracking-tighter text-black mb-3">
                  Hostel Wardens & Admins
                </h3>
                <p className="font-body text-sm text-black/85 leading-relaxed">
                  1-click technician dispatch, 14-day predictive fault alerts, room occupancy & fee
                  visibility, and 90% less paperwork across blocks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                data-cursor="WARDEN"
                className="mt-6 bg-black text-white px-5 py-3 border-2 border-black rounded-xl font-heading font-bold text-sm nb-shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
              >
                Open Warden Console →
              </button>
            </div>

            {/* Card 3: Dark Gray */}
            <div className="bg-nb-dark text-white border-2 border-black rounded-2xl p-7 nb-shadow-sm flex flex-col justify-between">
              <div>
                <span className="inline-block bg-white text-black border-2 border-black rounded-full px-3 py-1 font-heading text-xs font-extrabold uppercase mb-4">
                  Field Ops
                </span>
                <h3 className="font-heading text-3xl font-extrabold tracking-tighter text-white mb-3">
                  Maintenance Staff
                </h3>
                <p className="font-body text-sm text-white/85 leading-relaxed">
                  Zero-clutter, icon-driven mobile job queue sorted by AI urgency—mark jobs In
                  Progress or Resolved with one tap.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                data-cursor="STAFF"
                className="mt-6 bg-nb-yellow text-black px-5 py-3 border-2 border-black rounded-xl font-heading font-bold text-sm nb-shadow-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
              >
                Open Staff Queue →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. COMPETITOR COMPARISON & B2B IMPACT STRIP */}
      <section id="impact" className="bg-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block bg-nb-sage border-2 border-black rounded-xl px-4 py-1 font-heading text-xs font-extrabold uppercase mb-4">
              Benchmark & Impact
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Why HostelOS Wins Campus Adoption
            </h2>
          </div>

          <div className="overflow-x-auto border-2 border-black rounded-2xl nb-shadow-md mb-10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-nb-charcoal text-white border-b-2 border-black">
                  <th className="p-4 font-heading text-base font-extrabold">Capability</th>
                  <th className="p-4 font-heading text-base font-extrabold">Paper & WhatsApp</th>
                  <th className="p-4 font-heading text-base font-extrabold">Legacy Campus ERPs</th>
                  <th className="p-4 font-heading text-base font-extrabold bg-nb-yellow text-black border-l-2 border-black">
                    HostelOS (MERN + AI)
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr
                    key={row.metric}
                    className={idx % 2 === 0 ? 'bg-white border-b border-black/20' : 'bg-nb-muted border-b border-black/20'}
                  >
                    <td className="p-4 font-heading font-bold text-black">{row.metric}</td>
                    <td className="p-4 font-body text-sm text-black/75">{row.paper}</td>
                    <td className="p-4 font-body text-sm text-black/75">{row.legacy}</td>
                    <td className="p-4 font-body text-sm font-bold text-black bg-nb-yellow/40 border-l-2 border-black">
                      {row.hostelos}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* SDG & Greater Noida B2B SaaS Impact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-nb-muted border-2 border-black rounded-2xl p-6 nb-shadow-sm">
              <div className="font-heading text-xs font-extrabold uppercase bg-black text-nb-yellow inline-block px-3 py-1 rounded-lg mb-3">
                SDG 4 · Quality Education
              </div>
              <h3 className="font-heading text-2xl font-extrabold tracking-tighter mb-2">
                Uninterrupted Study Hours
              </h3>
              <p className="font-body text-sm text-black/80">
                Faster Wi-Fi & power restoration protects online lectures, labs, and exam prep.
              </p>
            </div>
            <div className="bg-nb-muted border-2 border-black rounded-2xl p-6 nb-shadow-sm">
              <div className="font-heading text-xs font-extrabold uppercase bg-black text-nb-yellow inline-block px-3 py-1 rounded-lg mb-3">
                SDG 9 & 11 · Smart Campus
              </div>
              <h3 className="font-heading text-2xl font-extrabold tracking-tighter mb-2">
                90%+ Paperless Operations
              </h3>
              <p className="font-body text-sm text-black/80">
                Eliminates thousands of physical register sheets across Greater Noida hostels.
              </p>
            </div>
            <div className="bg-nb-charcoal text-white border-2 border-black rounded-2xl p-6 nb-shadow-sm">
              <div className="font-heading text-xs font-extrabold uppercase bg-nb-yellow text-black inline-block px-3 py-1 rounded-lg mb-3">
                B2B SaaS · Pilot Ready
              </div>
              <h3 className="font-heading text-2xl font-extrabold tracking-tighter mb-2">
                Knowledge Park Rollout
              </h3>
              <p className="font-body text-sm text-white/85">
                Multi-block ready architecture designed for NIET & Greater Noida private hostels.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS (SAGE) */}
      <section className="bg-nb-sage border-y-2 border-black py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Trusted Across Blocks A, B & C
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-white border-2 border-black rounded-tr-3xl rounded-bl-3xl rounded-tl-[2px] rounded-br-[2px] p-6 nb-shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star
                        key={star}
                        className="w-5 h-5 fill-nb-star text-nb-star"
                      />
                    ))}
                  </div>
                  <p className="font-body text-sm sm:text-base text-black leading-relaxed mb-6">
                    “{t.quote}”
                  </p>
                </div>
                <div className="border-t-2 border-black/15 pt-4">
                  <div className="font-heading text-lg font-extrabold tracking-tighter text-black">
                    {t.name}
                  </div>
                  <div className="font-body text-xs text-black/70">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA */}
      <section className="bg-nb-yellow nb-dots py-20 px-4 sm:px-6 lg:px-8 border-b-2 border-black">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-heading text-4xl sm:text-6xl font-extrabold tracking-tighter text-black mb-5">
            Ready To Eliminate Hostel Paperwork Forever?
          </h2>
          <p className="font-body text-base sm:text-lg text-black/85 mb-8 max-w-2xl mx-auto">
            Switch between Student, Warden, and Maintenance Staff consoles in one click and test
            real-time ML triage live.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            data-cursor="LAUNCH"
            className="nb-btn font-heading font-extrabold text-lg inline-flex items-center gap-3"
          >
            Launch Live Demo Now
            <Wrench className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* 11. 4-COLUMN CHARCOAL FOOTER */}
      <footer className="bg-nb-charcoal text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="font-heading text-2xl font-extrabold tracking-tighter text-nb-yellow mb-3">
              HostelOS
            </div>
            <p className="font-body text-sm text-nb-sage leading-relaxed">
              Smart Hostel Management System powered by MERN + trained Naive Bayes & Ridge
              Regression AI triage.
            </p>
          </div>

          <div>
            <div className="font-heading text-base font-extrabold text-white mb-3">Platform</div>
            <ul className="space-y-2 font-body text-sm text-nb-sage">
              <li><a href="#features" className="hover:text-nb-yellow">Features</a></li>
              <li><a href="#architecture" className="hover:text-nb-yellow">Architecture</a></li>
              <li><a href="#live-ai" className="hover:text-nb-yellow">How It Works</a></li>
              <li><a href="#impact" className="hover:text-nb-yellow">Impact & SDG</a></li>
            </ul>
          </div>

          <div>
            <div className="font-heading text-base font-extrabold text-white mb-3">Portals</div>
            <ul className="space-y-2 font-body text-sm text-nb-sage">
              <li>
                <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-nb-yellow">
                  Student Portal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-nb-yellow">
                  Warden Command Desk
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-nb-yellow">
                  Maintenance Queue
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-heading text-base font-extrabold text-white mb-3">Connect</div>
            <div className="flex items-center gap-3 mb-4">
              {[Github, Linkedin, Globe, Mail].map((SocialIcon, idx) => (
                <a
                  key={idx}
                  href="#top"
                  aria-label="HostelOS link"
                  className="w-10 h-10 bg-nb-dark border border-[#a1a1aa] rounded-xl flex items-center justify-center text-white hover:bg-nb-yellow hover:text-black hover:border-black transition-colors duration-150"
                >
                  <SocialIcon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <p className="font-body text-xs text-nb-sage/80">
              NIET Greater Noida — B.Tech CSE (DS) Group A15 · Innovation & Entrepreneurship PBL
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
