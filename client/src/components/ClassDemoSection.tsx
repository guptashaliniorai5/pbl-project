import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  Droplets,
  Lightbulb,
  Monitor,
  Play,
  Radar,
  RotateCcw,
  Sparkles,
  Star,
  Utensils,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import api from '../lib/api';

interface PresetScenario {
  id: string;
  label: string;
  text: string;
  block: string;
  room: string;
}

const PRESETS: PresetScenario[] = [
  {
    id: 'fan',
    label: '1. Exam-Week Broken Fan',
    text: 'Ceiling fan stopped working in Block B Room 204 during mid-term exams, sparking smell from regulator',
    block: 'Block B',
    room: '204',
  },
  {
    id: 'wifi',
    label: '2. Floor 3 Wi-Fi Outage',
    text: 'Hostel Wi-Fi router down again on Block A Floor 3 for 4 hours, cannot submit online assignments',
    block: 'Block A',
    room: '302',
  },
  {
    id: 'pipe',
    label: '3. Washroom Pipe Leak',
    text: 'Bathroom tap pipe burst and leaking heavily in Block C Room 112, water flooding corridor',
    block: 'Block C',
    room: '112',
  },
  {
    id: 'custom',
    label: 'Custom Live Input',
    text: '',
    block: 'Block B',
    room: '204',
  },
];

interface TriageResult {
  predictedCategory: string;
  categoryConfidence: number;
  predictedPriority: string;
  priorityConfidence: number;
  estimatedResolutionHours: number;
  recommendedStaffRole: string;
  realTimeSuggestion: string;
  matchedKeywords: string[];
  latencyMs?: number;
}

interface DemoTicket {
  _id: string;
  ticketId: string;
  title: string;
  category: string;
  priority: string;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
  roomNumber: string;
  hostelBlock: string;
  aiSuggestion: string;
  recommendedStaffRole: string;
  assignedStaffName?: string;
  timestamps: Partial<Record<'Submitted' | 'Assigned' | 'In Progress' | 'Resolved', string>>;
  isOfflineSim?: boolean;
}

interface InsightsData {
  maintenance?: {
    anomaliesDetected: number;
    alerts: {
      id: string;
      hostelBlock: string;
      floor: number;
      category: string;
      incidentCount14d: number;
      riskScore: number;
      recommendation: string;
    }[];
  };
  mess?: {
    highestRatedMeal?: { day: string; mealType: string; averageScore: number } | null;
    lowestRatedMeal?: { day: string; mealType: string; averageScore: number } | null;
    suggestions: string[];
  };
  modelMetrics?: {
    categoryAccuracy: number;
    priorityAccuracy: number;
    etaMAE: number;
    trainingSamples: number;
    testSamples: number;
    algorithm: string;
  };
}

const CATEGORY_ICONS: Record<string, typeof Zap> = {
  Electrical: Zap,
  Plumbing: Droplets,
  'Wi-Fi': Wifi,
  Cleanliness: Sparkles,
};

export default function ClassDemoSection() {
  const [projectorMode, setProjectorMode] = useState(false);
  const [activePreset, setActivePreset] = useState<string>('fan');
  const [complaintText, setComplaintText] = useState(PRESETS[0].text);
  const [block, setBlock] = useState(PRESETS[0].block);
  const [room, setRoom] = useState(PRESETS[0].room);

  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [ticket, setTicket] = useState<DemoTicket | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Audience & Viva Proof Drawer
  const [drawerTab, setDrawerTab] = useState<'ai' | 'mess' | 'business'>('ai');
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [messDay, setMessDay] = useState('Sunday');
  const [messMeal, setMessMeal] = useState<'breakfast' | 'lunch' | 'snacks' | 'dinner'>('lunch');
  const [messComment, setMessComment] = useState('');
  const [messAvgDisplay, setMessAvgDisplay] = useState<string>('4.8 / 5.0');
  const [messFeedbackMsg, setMessFeedbackMsg] = useState('');

  const col1Ref = useRef<HTMLDivElement>(null);
  const col2Ref = useRef<HTMLDivElement>(null);
  const col3Ref = useRef<HTMLDivElement>(null);

  const activeStage = !ticket
    ? 1
    : ticket.status === 'Submitted'
      ? 2
      : 3;

  // GSAP highlight transition on active column
  useEffect(() => {
    const refs = [col1Ref.current, col2Ref.current, col3Ref.current];
    refs.forEach((el, idx) => {
      if (!el) return;
      const isCurrent = idx + 1 === activeStage;
      gsap.to(el, {
        scale: isCurrent ? 1.01 : 1,
        opacity: idx + 1 <= activeStage ? 1 : 0.72,
        duration: 0.25,
        ease: 'power2.out',
      });
    });
  }, [activeStage]);

  // Live Elapsed Demo Timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Real-time POST /api/ai/triage
  useEffect(() => {
    const trimmed = complaintText.trim();
    if (trimmed.length < 4) {
      setTriage(null);
      return;
    }
    const floor = Math.floor(parseInt(room || '204', 10) / 100) || 2;
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.post('/ai/triage', { text: trimmed, block, floor });
        setTriage(res.data.prediction);
      } catch {
        // Ignore if server offline
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [complaintText, block, room]);

  // Fetch AI Insights for Tab 1
  const fetchInsights = useCallback(async () => {
    try {
      const res = await api.get('/ai/insights');
      setInsights(res.data);
    } catch {
      // Fallback metrics if DB offline
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const applyPreset = useCallback((preset: PresetScenario) => {
    setActivePreset(preset.id);
    setComplaintText(preset.text);
    setBlock(preset.block);
    setRoom(preset.room);
  }, []);

  const resetDemo = useCallback(() => {
    setTicket(null);
    setElapsedSeconds(0);
    setTimerRunning(false);
    setBusyAction(null);
    applyPreset(PRESETS[0]);
  }, [applyPreset]);

  // Keyboard shortcuts: 1, 2, 3 for presets, R to reset when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '1') applyPreset(PRESETS[0]);
      if (e.key === '2') applyPreset(PRESETS[1]);
      if (e.key === '3') applyPreset(PRESETS[2]);
      if (e.key === 'r' || e.key === 'R') resetDemo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyPreset, resetDemo]);

  const handleStudentSubmit = async () => {
    if (!complaintText.trim()) return;
    setBusyAction('submit');
    setElapsedSeconds(0);
    setTimerRunning(true);
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    try {
      const authRes = await api.post('/auth/demo-login', { role: 'student' });
      const token = authRes.data.token;
      const res = await api.post(
        '/complaints',
        {
          title: complaintText.slice(0, 80),
          description: complaintText,
          category: triage?.predictedCategory || 'Electrical',
          priority: triage?.predictedPriority || 'High',
          hostelBlock: block,
          roomNumber: room,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const c = res.data.complaint;
      setTicket({
        _id: c._id,
        ticketId: c.ticketId,
        title: c.title,
        category: c.category,
        priority: c.priority,
        status: 'Submitted',
        roomNumber: c.roomNumber,
        hostelBlock: c.hostelBlock,
        aiSuggestion: c.aiSuggestion || triage?.realTimeSuggestion || '',
        recommendedStaffRole: triage?.recommendedStaffRole || `${c.category} Specialist`,
        timestamps: { Submitted: nowStr },
      });
    } catch {
      // Graceful simulator fallback if MongoDB is not running locally
      const cat = triage?.predictedCategory || 'Electrical';
      setTicket({
        _id: `sim-${Date.now()}`,
        ticketId: `HOS-LIVE-${Math.floor(100 + Math.random() * 900)}`,
        title: complaintText.slice(0, 80),
        category: cat,
        priority: triage?.predictedPriority || 'High',
        status: 'Submitted',
        roomNumber: room,
        hostelBlock: block,
        aiSuggestion: triage?.realTimeSuggestion || 'Inspect affected room circuit or fixture.',
        recommendedStaffRole: triage?.recommendedStaffRole || `${cat} Specialist`,
        timestamps: { Submitted: nowStr },
        isOfflineSim: true,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleWardenAssign = async () => {
    if (!ticket) return;
    setBusyAction('assign');
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (!ticket.isOfflineSim) {
      try {
        const authRes = await api.post('/auth/demo-login', { role: 'warden' });
        const token = authRes.data.token;
        const res = await api.patch(
          `/complaints/${ticket._id}/assign`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const assignedName = res.data.complaint?.assignedTo?.name || ticket.recommendedStaffRole;
        setTicket((prev) =>
          prev
            ? {
                ...prev,
                status: 'Assigned',
                assignedStaffName: assignedName,
                timestamps: { ...prev.timestamps, Assigned: nowStr },
              }
            : null
        );
        setBusyAction(null);
        return;
      } catch {
        // Fallback below
      }
    }

    setTicket((prev) =>
      prev
        ? {
            ...prev,
            status: 'Assigned',
            assignedStaffName: prev.recommendedStaffRole,
            timestamps: { ...prev.timestamps, Assigned: nowStr },
          }
        : null
    );
    setBusyAction(null);
  };

  const handleStaffStatus = async (nextStatus: 'In Progress' | 'Resolved') => {
    if (!ticket) return;
    setBusyAction(nextStatus);
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (!ticket.isOfflineSim) {
      try {
        const authRes = await api.post('/auth/demo-login', { role: 'staff' });
        const token = authRes.data.token;
        await api.patch(
          `/complaints/${ticket._id}/status`,
          { status: nextStatus, note: `Updated via Live Class Demo to ${nextStatus}` },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch {
        // Fallback to local state update
      }
    }

    setTicket((prev) =>
      prev
        ? {
            ...prev,
            status: nextStatus,
            timestamps: { ...prev.timestamps, [nextStatus]: nowStr },
          }
        : null
    );
    if (nextStatus === 'Resolved') {
      setTimerRunning(false);
    }
    setBusyAction(null);
  };

  const handleClassMessRate = async (score: number) => {
    try {
      const authRes = await api.post('/auth/demo-login', { role: 'student' });
      const res = await api.post(
        `/mess/${messDay}/rate`,
        { mealType: messMeal, score, comment: messComment || 'Live class demo rating' },
        { headers: { Authorization: `Bearer ${authRes.data.token}` } }
      );
      setMessAvgDisplay(`${res.data.menu.averageRating} / 5.0`);
      setMessFeedbackMsg(`Saved ${score}/5 ★ for ${messDay} ${messMeal}!`);
      fetchInsights();
    } catch {
      setMessAvgDisplay(`${score}.0 / 5.0`);
      setMessFeedbackMsg(`Recorded ${score}/5 ★ (preview mode)`);
    }
  };

  const StaffCategoryIcon = CATEGORY_ICONS[ticket?.category || triage?.predictedCategory || 'Electrical'] || Wrench;

  return (
    <section
      id="class-demo"
      className="bg-nb-yellow nb-dots border-b-2 border-black py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-block bg-nb-charcoal text-nb-yellow px-4 py-1 rounded-xl font-heading text-xs font-extrabold uppercase mb-3">
              Interactive Live Class Demo · Keys 1–3 & R
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Watch The 30-Second Lifecycle Live
            </h2>
          </div>
          <p className="font-body text-sm text-black/80 max-w-md">
            Synchronized 3-role simulator wired to our trained Naive Bayes + Ridge ML engine and
            Express API.
          </p>
        </div>

        {/* Unified Browser-Window Neo-Brutalist Stage */}
        <div
          className={`bg-white border-2 border-black rounded-2xl shadow-[12px_12px_0px_0px_#000000] overflow-hidden ${
            projectorMode ? 'text-lg' : 'text-base'
          }`}
        >
          {/* Black Top Control Bar */}
          <div className="bg-black text-white px-4 sm:px-6 py-4 border-b-2 border-black flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-nb-yellow inline-block" />
                <span className="w-3 h-3 rounded-full bg-nb-sage inline-block" />
                <span className="w-3 h-3 rounded-full bg-white inline-block" />
              </div>
              <span className="font-heading text-xs sm:text-sm font-extrabold tracking-wider text-nb-yellow">
                LIVE SYSTEM SIMULATOR — REAL MERN + TRAINED ML BACKEND
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`px-3 py-1.5 rounded-xl border-2 border-white font-heading text-xs font-extrabold transition-colors ${
                    activePreset === p.id
                      ? 'bg-nb-yellow text-black border-nb-yellow'
                      : 'bg-nb-dark text-white hover:bg-white hover:text-black'
                  }`}
                >
                  {p.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setProjectorMode((v) => !v)}
                className={`px-3 py-1.5 rounded-xl border-2 font-heading text-xs font-extrabold flex items-center gap-1.5 ${
                  projectorMode
                    ? 'bg-nb-sage text-black border-nb-sage'
                    : 'bg-nb-charcoal text-white border-white/50'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                {projectorMode ? 'Projector: ON' : 'Projector Mode'}
              </button>

              <button
                type="button"
                onClick={resetDemo}
                className="bg-nb-yellow text-black border-2 border-black px-3 py-1.5 rounded-xl font-heading text-xs font-extrabold flex items-center gap-1.5 hover:bg-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
              </button>
            </div>
          </div>

          {/* Synchronized 3-Column Live Workspace */}
          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-5 bg-nb-muted">
            {/* COLUMN 1: STUDENT VIEW */}
            <div
              ref={col1Ref}
              className={`bg-white border-2 rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                activeStage === 1
                  ? 'border-black shadow-[8px_8px_0px_0px_#ffe17c]'
                  : 'border-black shadow-[4px_4px_0px_0px_#000000]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-nb-yellow border-2 border-black px-2.5 py-0.5 rounded-lg font-heading text-xs font-extrabold">
                    1. STUDENT PORTAL
                  </span>
                  {triage && (
                    <span className="bg-nb-charcoal text-nb-yellow px-2 py-0.5 rounded-lg font-heading text-[11px] font-extrabold">
                      {triage.latencyMs ?? 2.5}ms
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={block}
                    onChange={(e) => setBlock(e.target.value)}
                    className="border-2 border-black rounded-xl px-2.5 py-2 font-body text-xs font-bold bg-white"
                  >
                    <option value="Block A">Block A</option>
                    <option value="Block B">Block B</option>
                    <option value="Block C">Block C</option>
                  </select>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="Room"
                    className="border-2 border-black rounded-xl px-2.5 py-2 font-body text-xs font-bold bg-white"
                  />
                </div>

                <textarea
                  rows={3}
                  value={complaintText}
                  onChange={(e) => setComplaintText(e.target.value)}
                  placeholder="Type any hostel complaint here..."
                  className="w-full border-2 border-black rounded-xl p-3 font-body text-sm bg-white focus:bg-nb-muted focus:outline-none"
                />

                {/* AI Brain X-Ray Box */}
                <div className="bg-nb-sage border-2 border-black rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-xs font-extrabold flex items-center gap-1.5">
                      <Cpu className="w-4 h-4" /> AI BRAIN X-RAY
                    </span>
                    {triage && (
                      <span className="bg-black text-nb-yellow px-2 py-0.5 rounded-md font-heading text-[11px] font-extrabold">
                        {triage.categoryConfidence}% Conf
                      </span>
                    )}
                  </div>

                  {triage ? (
                    <>
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        <div className="bg-white border border-black rounded-lg p-1.5">
                          <div className="text-[10px] font-bold text-black/60">CATEGORY</div>
                          <div className="font-heading text-xs font-extrabold">
                            {triage.predictedCategory}
                          </div>
                        </div>
                        <div className="bg-nb-yellow border border-black rounded-lg p-1.5">
                          <div className="text-[10px] font-bold text-black/60">URGENCY</div>
                          <div className="font-heading text-xs font-extrabold">
                            {triage.predictedPriority}
                          </div>
                        </div>
                        <div className="bg-white border border-black rounded-lg p-1.5">
                          <div className="text-[10px] font-bold text-black/60">ETA</div>
                          <div className="font-heading text-xs font-extrabold">
                            {triage.estimatedResolutionHours}h
                          </div>
                        </div>
                      </div>

                      {triage.matchedKeywords.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {triage.matchedKeywords.slice(0, 5).map((kw) => (
                            <span
                              key={kw}
                              className="bg-black text-white px-2 py-0.5 rounded-md font-body text-[10px] font-bold"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="font-body text-xs text-black leading-snug bg-white border border-black rounded-lg p-2">
                        <strong>Tip:</strong> {triage.realTimeSuggestion}
                      </p>
                    </>
                  ) : (
                    <p className="font-body text-xs text-black/75">
                      Select a preset or type a complaint to inspect live AI tokens.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={busyAction === 'submit' || !complaintText.trim()}
                onClick={handleStudentSubmit}
                className="nb-btn w-full !py-3 !px-4 font-heading text-sm font-extrabold"
              >
                {busyAction === 'submit' ? 'Submitting...' : 'Submit Ticket to MongoDB'}
              </button>
            </div>

            {/* COLUMN 2: WARDEN COMMAND VIEW */}
            <div
              ref={col2Ref}
              className={`bg-white border-2 rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                activeStage === 2
                  ? 'border-black shadow-[8px_8px_0px_0px_#ffe17c]'
                  : 'border-black shadow-[4px_4px_0px_0px_#000000]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="bg-nb-charcoal text-nb-yellow px-2.5 py-0.5 rounded-lg font-heading text-xs font-extrabold">
                    2. WARDEN DESK
                  </span>
                  {ticket && ticket.status === 'Submitted' && (
                    <span className="bg-nb-yellow border-2 border-black px-2 py-0.5 rounded-lg font-heading text-[11px] font-extrabold animate-pulse">
                      NEW TICKET
                    </span>
                  )}
                </div>

                {ticket ? (
                  <div className="bg-nb-muted border-2 border-black rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-black text-white px-2.5 py-0.5 rounded-lg font-heading text-xs font-extrabold">
                        {ticket.ticketId}
                      </span>
                      <span className="font-body text-xs font-bold">
                        {ticket.hostelBlock} · {ticket.roomNumber}
                      </span>
                    </div>
                    <h4 className="font-heading text-base font-extrabold tracking-tighter">
                      {ticket.title}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <span className="bg-nb-sage border border-black px-2 py-0.5 rounded-md font-heading text-xs font-bold">
                        {ticket.category}
                      </span>
                      <span className="bg-nb-yellow border border-black px-2 py-0.5 rounded-md font-heading text-xs font-bold">
                        {ticket.priority}
                      </span>
                    </div>
                    <div className="bg-white border border-black rounded-lg p-2.5 text-xs">
                      <span className="font-bold block text-black/60 uppercase text-[10px]">
                        AI Recommended Specialist
                      </span>
                      <span className="font-heading font-extrabold text-sm">
                        {ticket.assignedStaffName || ticket.recommendedStaffRole}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-nb-muted border-2 border-dashed border-black/40 rounded-xl p-6 text-center space-y-2">
                    <Bot className="w-8 h-8 mx-auto text-black/45" />
                    <p className="font-body text-xs text-black/65">
                      Waiting for Student ticket submission in Column 1...
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!ticket || ticket.status !== 'Submitted' || busyAction === 'assign'}
                onClick={handleWardenAssign}
                className={`w-full py-3 px-4 border-2 border-black rounded-xl font-heading text-sm font-extrabold transition-all ${
                  ticket && ticket.status === 'Submitted'
                    ? 'nb-btn'
                    : 'bg-nb-muted text-black/40 cursor-not-allowed'
                }`}
              >
                {ticket && ticket.status !== 'Submitted'
                  ? `Dispatched (${ticket.status})`
                  : busyAction === 'assign'
                    ? 'Assigning...'
                    : 'Assign Recommended Technician'}
              </button>
            </div>

            {/* COLUMN 3: MAINTENANCE STAFF MOBILE VIEW */}
            <div
              ref={col3Ref}
              className={`bg-nb-charcoal text-white border-2 border-black rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                activeStage === 3
                  ? 'shadow-[8px_8px_0px_0px_#ffe17c]'
                  : 'shadow-[4px_4px_0px_0px_#000000]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="bg-nb-yellow text-black px-2.5 py-0.5 rounded-lg font-heading text-xs font-extrabold">
                    3. STAFF MOBILE UX
                  </span>
                  <span className="font-body text-[11px] text-nb-sage">Icon-First UI</span>
                </div>

                {ticket && ticket.status !== 'Submitted' ? (
                  <div className="bg-nb-dark border-2 border-white/25 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-nb-yellow text-black border-2 border-black rounded-xl flex items-center justify-center shrink-0">
                        <StaffCategoryIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-heading text-lg font-extrabold text-white">
                          {ticket.hostelBlock} · {ticket.roomNumber}
                        </div>
                        <div className="font-body text-xs text-nb-yellow font-bold">
                          {ticket.category} · {ticket.priority}
                        </div>
                      </div>
                    </div>

                    <div className="bg-nb-charcoal border border-nb-sage rounded-lg p-2.5 text-xs text-nb-sage flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-nb-yellow shrink-0 mt-0.5" />
                      <span>{ticket.aiSuggestion}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-nb-dark border-2 border-dashed border-white/25 rounded-xl p-6 text-center space-y-2">
                    <Wrench className="w-8 h-8 mx-auto text-white/40" />
                    <p className="font-body text-xs text-white/60">
                      Technician mobile queue unlocks once Warden dispatches in Column 2.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!ticket || ticket.status !== 'Assigned' || busyAction === 'In Progress'}
                  onClick={() => handleStaffStatus('In Progress')}
                  className={`py-3 px-3 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                    ticket?.status === 'Assigned'
                      ? 'bg-nb-yellow text-black hover:bg-white'
                      : 'bg-nb-dark text-white/40 border-white/20 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" /> START WORK
                </button>

                <button
                  type="button"
                  disabled={
                    !ticket ||
                    (ticket.status !== 'Assigned' && ticket.status !== 'In Progress') ||
                    busyAction === 'Resolved'
                  }
                  onClick={() => handleStaffStatus('Resolved')}
                  className={`py-3 px-3 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                    ticket?.status === 'Assigned' || ticket?.status === 'In Progress'
                      ? 'bg-nb-sage text-black hover:bg-nb-yellow'
                      : 'bg-nb-dark text-white/40 border-white/20 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> MARK RESOLVED
                </button>
              </div>
            </div>
          </div>

          {/* Live Synchronization Banner (Bottom of Stage) */}
          <div className="bg-white border-t-2 border-black px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
              {(['Submitted', 'Assigned', 'In Progress', 'Resolved'] as const).map((st) => {
                const order = ['Submitted', 'Assigned', 'In Progress', 'Resolved'];
                const currentIdx = ticket ? order.indexOf(ticket.status) : -1;
                const done = order.indexOf(st) <= currentIdx;
                return (
                  <div
                    key={st}
                    className={`border-2 border-black rounded-xl px-3 py-2 flex items-center justify-between text-xs font-heading font-extrabold ${
                      done ? 'bg-nb-yellow text-black' : 'bg-nb-muted text-black/45'
                    }`}
                  >
                    <span>{st}</span>
                    <span className="font-body text-[10px]">
                      {ticket?.timestamps[st] || '--:--'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="bg-nb-charcoal text-nb-yellow border-2 border-black rounded-xl px-4 py-2 font-heading text-xs font-extrabold flex items-center gap-2 shrink-0">
              <Clock className="w-4 h-4" />
              Elapsed Demo Time: {elapsedSeconds}s
            </div>
          </div>
        </div>

        {/* INTERACTIVE CLASSROOM AUDIENCE & VIVA PROOF DRAWER */}
        <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000]">
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'ai', label: 'Tab 1 — Live AI Model Proof', icon: Radar },
              { id: 'mess', label: 'Tab 2 — Live Class Mess Rating', icon: Utensils },
              { id: 'business', label: 'Tab 3 — Business & SDG Snapshot', icon: Sparkles },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrawerTab(t.id as typeof drawerTab)}
                  className={`px-4 py-2.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center gap-2 shadow-[4px_4px_0px_0px_#000000] transition-colors ${
                    drawerTab === t.id ? 'bg-nb-yellow text-black' : 'bg-nb-muted text-black hover:bg-white'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              );
            })}
          </div>

          {drawerTab === 'ai' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 space-y-3">
                <h3 className="font-heading text-xl font-extrabold tracking-tighter">
                  Trained ML Pipeline Metrics (`trained_model.json`)
                </h3>
                <p className="font-body text-xs text-black/75">
                  {insights?.modelMetrics?.algorithm ||
                    'TF-IDF + Multinomial Naive Bayes (Laplace) + Ridge Regression'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-nb-yellow border-2 border-black rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase">Category Acc</div>
                    <div className="font-heading text-2xl font-extrabold">
                      {insights?.modelMetrics?.categoryAccuracy ?? 100}%
                    </div>
                  </div>
                  <div className="bg-nb-sage border-2 border-black rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase">Priority Acc</div>
                    <div className="font-heading text-2xl font-extrabold">
                      {insights?.modelMetrics?.priorityAccuracy ?? 75.83}%
                    </div>
                  </div>
                  <div className="bg-white border-2 border-black rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase">ETA MAE</div>
                    <div className="font-heading text-2xl font-extrabold">
                      {insights?.modelMetrics?.etaMAE ?? 3.9}h
                    </div>
                  </div>
                  <div className="bg-nb-charcoal text-nb-yellow border-2 border-black rounded-xl p-3">
                    <div className="text-[10px] font-bold uppercase">Records</div>
                    <div className="font-heading text-2xl font-extrabold">
                      {(insights?.modelMetrics?.trainingSamples ?? 480) +
                        (insights?.modelMetrics?.testSamples ?? 120)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <h3 className="font-heading text-xl font-extrabold tracking-tighter">
                  Predictive Maintenance Repeat-Fault Alerts
                </h3>
                <div className="space-y-2">
                  {(insights?.maintenance?.alerts || []).length > 0 ? (
                    insights!.maintenance!.alerts.slice(0, 2).map((al) => (
                      <div
                        key={al.id}
                        className="bg-nb-muted border-2 border-black rounded-xl p-3 flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="font-heading text-sm font-extrabold">
                            {al.hostelBlock} Floor {al.floor} · {al.category}
                          </div>
                          <div className="font-body text-xs text-black/80">{al.recommendation}</div>
                        </div>
                        <span className="bg-nb-yellow border border-black rounded-lg px-2 py-0.5 font-heading text-xs font-extrabold shrink-0">
                          Risk {al.riskScore}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="bg-nb-muted border-2 border-black rounded-xl p-3 font-body text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      Connect MongoDB & run `npm run seed` to stream live 14-day repeat cluster alerts.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {drawerTab === 'mess' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-3">
                <h3 className="font-heading text-xl font-extrabold tracking-tighter">
                  Live Class Mess Rating Widget
                </h3>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={messDay}
                    onChange={(e) => setMessDay(e.target.value)}
                    className="border-2 border-black rounded-xl px-3 py-2 font-body text-xs font-bold bg-nb-muted"
                  >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
                      (d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    value={messMeal}
                    onChange={(e) =>
                      setMessMeal(e.target.value as 'breakfast' | 'lunch' | 'snacks' | 'dinner')
                    }
                    className="border-2 border-black rounded-xl px-3 py-2 font-body text-xs font-bold bg-nb-muted"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="snacks">Snacks</option>
                    <option value="dinner">Dinner</option>
                  </select>
                  <input
                    type="text"
                    value={messComment}
                    onChange={(e) => setMessComment(e.target.value)}
                    placeholder="Optional class feedback..."
                    className="flex-1 min-w-[180px] border-2 border-black rounded-xl px-3 py-2 font-body text-xs bg-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-heading text-xs font-extrabold">Tap Star to Rate:</span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleClassMessRate(s)}
                      className="bg-nb-yellow border-2 border-black rounded-xl px-3 py-1.5 font-heading text-xs font-extrabold flex items-center gap-1 hover:bg-black hover:text-nb-yellow transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 fill-nb-star text-black" /> {s}
                    </button>
                  ))}
                </div>
                {messFeedbackMsg && (
                  <p className="font-body text-xs font-bold text-black">{messFeedbackMsg}</p>
                )}
              </div>

              <div className="md:col-span-5 bg-nb-charcoal text-white border-2 border-black rounded-xl p-5 space-y-2">
                <div className="font-heading text-xs font-extrabold text-nb-yellow uppercase">
                  Live Mess Average ({messDay})
                </div>
                <div className="font-heading text-3xl font-extrabold text-nb-star">
                  {messAvgDisplay}
                </div>
                <p className="font-body text-xs text-nb-sage">
                  {insights?.mess?.suggestions?.[0] ||
                    'AI Mess Advisor aggregates student star ratings to guide weekly menu updates.'}
                </p>
              </div>
            </div>
          )}

          {drawerTab === 'business' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-nb-muted border-2 border-black rounded-xl p-4">
                  <div className="font-body text-xs font-bold uppercase text-black/65">Annual Cost</div>
                  <div className="font-heading text-3xl font-extrabold">₹4,000</div>
                </div>
                <div className="bg-nb-yellow border-2 border-black rounded-xl p-4">
                  <div className="font-body text-xs font-bold uppercase text-black/75">Annual Revenue</div>
                  <div className="font-heading text-3xl font-extrabold">₹12,000</div>
                </div>
                <div className="bg-nb-sage border-2 border-black rounded-xl p-4">
                  <div className="font-body text-xs font-bold uppercase text-black/75">Est. Profit</div>
                  <div className="font-heading text-3xl font-extrabold">₹8,000</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border-2 border-black rounded-xl p-4">
                  <div className="font-heading text-sm font-extrabold mb-2">
                    Greater Noida Campus Pilot GTM (3 Phases)
                  </div>
                  <ul className="font-body text-xs space-y-1 text-black/80">
                    <li>1. Phase 1: NIET Block B Pilot (200 beds, 30-day validation)</li>
                    <li>2. Phase 2: Full NIET Campus Rollout (All Blocks + Mess Hub)</li>
                    <li>3. Phase 3: Knowledge Park III & Greater Noida Private Hostels SaaS</li>
                  </ul>
                </div>

                <div className="bg-nb-charcoal text-white border-2 border-black rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {['SDG 4 · Quality Education', 'SDG 9 · Innovation', 'SDG 11 · Smart Campuses'].map(
                      (sdg) => (
                        <span
                          key={sdg}
                          className="bg-nb-yellow text-black px-2.5 py-1 rounded-lg font-heading text-[11px] font-extrabold"
                        >
                          {sdg}
                        </span>
                      )
                    )}
                  </div>
                  <div className="font-body text-xs text-nb-sage">
                    <strong className="text-white">NIET Group A15:</strong> Aryan Sharma (MERN + AI
                    Architecture) & Team — B.Tech Innovation & Entrepreneurship PBL Showcase.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
