import { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Utensils,
  AlertTriangle,
  Star,
  ArrowRight,
  Clock,
} from 'lucide-react';
import CardSwap, { Card } from './brutalist/CardSwap';

interface DeckMeta {
  title: string;
  subtitle: string;
  bgClass: string;
  textClass: string;
  checklist: string[];
}

const DECK_META: DeckMeta[] = [
  {
    title: 'Live Ticket Lifecycle',
    subtitle: 'Transparent 4-stage resolution pipeline replacing WhatsApp & paper registers.',
    bgClass: 'bg-nb-yellow',
    textClass: 'text-black',
    checklist: [
      'Instant Ticket ID (HOS-2026xxx) upon submission',
      '1-click Warden assignment to specialized staff',
      'Timestamped audit trail from Submitted to Resolved',
    ],
  },
  {
    title: 'Real-Time AI Triage',
    subtitle: 'TF-IDF + Multinomial Naive Bayes classifies faults in under 15ms.',
    bgClass: 'bg-nb-sage',
    textClass: 'text-black',
    checklist: [
      'Auto-detects Electrical, Plumbing, Wi-Fi & Cleanliness',
      'Ridge Regression ETA estimator factoring staff load',
      'Explainable matched keywords + instant safety tip',
    ],
  },
  {
    title: 'Weekly Mess Menu & Ratings',
    subtitle: 'Daily Indian hostel meal schedules paired with live 5-star student ratings.',
    bgClass: 'bg-white',
    textClass: 'text-black',
    checklist: [
      '7-day Breakfast, Lunch, Snacks & Dinner timings',
      '1–5 Star rating & feedback per meal slot',
      'AI Mess Advisor flags lowest-rated dishes for Warden',
    ],
  },
  {
    title: 'Predictive Maintenance Radar',
    subtitle: 'Detects recurring block & floor anomalies before equipment fails.',
    bgClass: 'bg-nb-charcoal',
    textClass: 'text-white',
    checklist: [
      'Flags >= 3 repeat faults in 14 days automatically',
      'Computes 0–99 Risk Score per Block & Floor',
      'Actionable preventive dispatch checklist for Wardens',
    ],
  },
];

export default function InteractiveModuleDeck() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = DECK_META[activeIdx] || DECK_META[0];

  return (
    <section className="bg-white border-t-2 border-b-2 border-black py-20 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left: Selected Card Explanation + Live Checklist */}
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 bg-nb-charcoal text-nb-yellow px-4 py-1.5 rounded-xl nb-border nb-shadow-sm text-xs font-bold uppercase tracking-wider">
            Interactive Module Deck · {activeIdx + 1} / 4
          </div>

          <h2 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tighter text-black">
            {current.title}
          </h2>

          <p className="font-body text-lg text-black/80 leading-relaxed">
            {current.subtitle}
          </p>

          <div className="bg-nb-muted nb-border nb-shadow-md rounded-xl p-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-black/70">
              Active Module Capabilities
            </p>
            <ul className="space-y-3">
              {current.checklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm font-medium text-black">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-black mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2 pt-2">
            {DECK_META.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-3 py-1.5 rounded-xl nb-border text-xs font-bold transition-all ${
                  activeIdx === idx
                    ? 'bg-nb-yellow text-black nb-shadow-sm'
                    : 'bg-white text-black/70 hover:bg-nb-muted'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
            <span className="text-xs text-black/60 ml-2">Hover deck to pause</span>
          </div>
        </div>

        {/* Right: GSAP 3D CardSwap */}
        <div className="lg:col-span-7 flex items-center justify-center min-h-[430px] pt-8 pb-6">
          <CardSwap
            width={430}
            height={320}
            cardDistance={44}
            verticalDistance={46}
            skewAmount={4}
            pauseOnHover={true}
            onActiveChange={(idx) => setActiveIdx(idx)}
            onCardClick={(idx) => setActiveIdx(idx)}
          >
            {/* Card 1: Live Ticket Lifecycle */}
            <Card customClass="bg-nb-yellow p-6 flex flex-col justify-between cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="bg-black text-white px-3 py-1 rounded-xl text-xs font-bold">
                  HOS-2026009
                </span>
                <span className="bg-white nb-border px-2.5 py-1 rounded-xl text-xs font-bold">
                  Block B · 204
                </span>
              </div>
              <div>
                <h3 className="font-heading text-2xl font-extrabold tracking-tighter mb-2">
                  Live Ticket Lifecycle
                </h3>
                <p className="text-sm text-black/80 mb-4">
                  MCB tripping in Block B Room 204
                </p>
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-bold">
                  {['Submitted', 'Assigned', 'In Progress', 'Resolved'].map((stage, sIdx) => (
                    <div
                      key={stage}
                      className={`py-2 px-1 rounded-xl nb-border ${
                        sIdx <= 2 ? 'bg-nb-charcoal text-nb-yellow' : 'bg-white text-black'
                      }`}
                    >
                      {stage}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold pt-2 border-t-2 border-black">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" /> ETA: 2.4 hrs
                </span>
                <span className="flex items-center gap-1">
                  Electrician Assigned <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Card>

            {/* Card 2: Real-Time AI Triage Confidence Card */}
            <Card customClass="bg-nb-sage p-6 flex flex-col justify-between cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="bg-nb-charcoal text-white px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-nb-yellow" /> AI TRIAGE ENGINE
                </span>
                <span className="bg-nb-yellow nb-border px-2.5 py-1 rounded-xl text-xs font-bold">
                  98.4% CONF
                </span>
              </div>
              <div>
                <h3 className="font-heading text-2xl font-extrabold tracking-tighter mb-1">
                  Electrical · Critical
                </h3>
                <p className="text-sm text-black/80 mb-3">
                  Matched tokens: <span className="font-bold">fan, capacitor, mcb, tripping</span>
                </p>
                <div className="bg-white nb-border rounded-xl p-3 text-xs font-medium">
                  Tip: Switch off room MCB immediately if sparks or burning smell occur.
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold pt-2 border-t-2 border-black">
                <span>TF-IDF + Naive Bayes</span>
                <span>Predicted ETA: 2.5 hrs</span>
              </div>
            </Card>

            {/* Card 3: Weekly Mess Menu & Student Food Rating Card */}
            <Card customClass="bg-white p-6 flex flex-col justify-between cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="bg-nb-yellow nb-border px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5" /> SUNDAY MESS
                </span>
                <span className="bg-nb-charcoal text-nb-star px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-nb-star" /> 4.8 / 5.0
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-extrabold tracking-tighter">
                  Weekly Mess & Ratings
                </h3>
                <div className="bg-nb-muted nb-border rounded-xl p-3 text-xs space-y-1">
                  <p>
                    <span className="font-bold">Lunch:</span> Paneer Butter Masala, Dal Makhani,
                    Butter Naan, Gulab Jamun
                  </p>
                  <p>
                    <span className="font-bold">Dinner:</span> Palak Paneer, Toor Dal, Ice Cream
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold pt-2 border-t-2 border-black">
                <span>12:30 PM – 02:30 PM</span>
                <span>Student Verified</span>
              </div>
            </Card>

            {/* Card 4: Predictive Maintenance Anomaly Alert Card */}
            <Card customClass="bg-nb-charcoal text-white p-6 flex flex-col justify-between cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="bg-nb-yellow text-black px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> ANOMALY DETECTED
                </span>
                <span className="bg-nb-dark border-2 border-white px-2.5 py-1 rounded-xl text-xs font-bold text-nb-yellow">
                  RISK 92 / 100
                </span>
              </div>
              <div>
                <h3 className="font-heading text-2xl font-extrabold tracking-tighter text-white mb-1">
                  Floor 3 · Wi-Fi Drops
                </h3>
                <p className="text-sm text-white/80 mb-3">
                  5+ recurring router packet-loss tickets in the last 14 days across Rooms 302–306.
                </p>
                <div className="bg-nb-dark border-2 border-nb-yellow rounded-xl p-3 text-xs text-nb-yellow">
                  Action: Audit Floor 3 PoE switch & rebalance 5GHz channels.
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-bold pt-2 border-t-2 border-white/30 text-white/80">
                <span>Warden Preventive Radar</span>
                <span>14-Day Window</span>
              </div>
            </Card>
          </CardSwap>
        </div>
      </div>
    </section>
  );
}
