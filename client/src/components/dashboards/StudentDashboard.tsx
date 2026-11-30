import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Home,
  Pin,
  Star,
  Ticket,
  Utensils,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast';
import LiveAIComplaintWizard from '../LiveAIComplaintWizard';
import DigitalHostelVault from '../DigitalHostelVault';

interface TimelineEntry {
  status: string;
  note: string;
  timestamp: string;
}

interface ComplaintItem {
  _id: string;
  ticketId: string;
  title: string;
  description: string;
  category: string;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
  priority: string;
  roomNumber: string;
  hostelBlock: string;
  aiPredictedEtaHours?: number;
  assignedTo?: { name: string; specialization?: string } | null;
  timeline: TimelineEntry[];
  createdAt: string;
}

interface MessMenuItem {
  _id: string;
  day: string;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
  timings: {
    breakfast: string;
    lunch: string;
    snacks: string;
    dinner: string;
  };
  averageRating: number;
}

interface NoticeItem {
  _id: string;
  title: string;
  content: string;
  category: string;
  pinned: boolean;
  createdAt: string;
}

const STAGES = ['Submitted', 'Assigned', 'In Progress', 'Resolved'] as const;

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [menus, setMenus] = useState<MessMenuItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [gateLogsCount, setGateLogsCount] = useState(0);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [ratingBusy, setRatingBusy] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [cRes, mRes, nRes, gRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/mess'),
        api.get('/notices'),
        api.get('/gatelogs'),
      ]);
      setComplaints(cRes.data.complaints || []);
      const fetchedMenus: MessMenuItem[] = mRes.data.menus || [];
      setMenus(fetchedMenus);
      if (fetchedMenus.length > 0 && !fetchedMenus.some((m) => m.day === selectedDay)) {
        setSelectedDay(fetchedMenus[0].day);
      }
      setNotices(nRes.data.notices || []);
      setGateLogsCount((gRes.data.logs || []).length);
    } catch {
      showToast('Failed to load student dashboard data.', 'error');
    }
  }, [selectedDay, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeTickets = complaints.filter((c) => c.status !== 'Resolved').length;
  const avgEta =
    complaints.length > 0
      ? (
          complaints.reduce((acc, c) => acc + (c.aiPredictedEtaHours || 6), 0) /
          complaints.length
        ).toFixed(1)
      : '4.5';

  const currentMenu = menus.find((m) => m.day === selectedDay) || menus[0];

  const handleRateMeal = async (
    day: string,
    mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner',
    score: number
  ) => {
    setRatingBusy(`${day}-${mealType}`);
    try {
      const res = await api.post(`/mess/${day}/rate`, {
        mealType,
        score,
        comment: `Rated ${score}/5 via Student Portal`,
      });
      setMenus((prev) => prev.map((m) => (m.day === day ? res.data.menu : m)));
      showToast(`Rated ${day} ${mealType}: ${score}/5 ★`);
    } catch {
      showToast('Could not submit meal rating.', 'error');
    } finally {
      setRatingBusy(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
            Welcome, {user?.name}
          </h1>
          <p className="font-body text-sm text-black/75">
            ERP: <strong>{user?.erpId || '0261CSDS317'}</strong> · {user?.hostelBlock || 'Block B'},
            Room {user?.roomNumber || '204'}
          </p>
        </div>
      </div>

      {/* Top KPI Strip (4 crisp cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-nb-yellow border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-body text-xs font-bold uppercase text-black/75">Room & Block</span>
            <Home className="w-5 h-5 text-black" />
          </div>
          <div className="font-heading text-2xl font-extrabold tracking-tighter">
            {user?.hostelBlock || 'Block B'} · {user?.roomNumber || '204'}
          </div>
        </div>

        <div className="bg-white border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-body text-xs font-bold uppercase text-black/75">Active Tickets</span>
            <Ticket className="w-5 h-5 text-black" />
          </div>
          <div className="font-heading text-2xl font-extrabold tracking-tighter">
            {activeTickets} Open
          </div>
        </div>

        <div className="bg-nb-sage border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-body text-xs font-bold uppercase text-black/75">Avg Est. Fix</span>
            <Clock className="w-5 h-5 text-black" />
          </div>
          <div className="font-heading text-2xl font-extrabold tracking-tighter">
            {avgEta} hrs
          </div>
        </div>

        <div className="bg-nb-charcoal text-white border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-body text-xs font-bold uppercase text-nb-sage">Fee Status</span>
            <CreditCard className="w-5 h-5 text-nb-yellow" />
          </div>
          <div className="font-heading text-2xl font-extrabold tracking-tighter text-nb-yellow">
            Q4 Paid ✓
          </div>
        </div>
      </div>

      {/* Live AI Complaint Wizard + Real-Time Complaint Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <h2 className="font-heading text-2xl font-extrabold tracking-tighter mb-4">
            File New Complaint (AI Triage)
          </h2>
          <LiveAIComplaintWizard
            defaultBlock={user?.hostelBlock || 'Block B'}
            defaultRoom={user?.roomNumber || '204'}
            onTicketCreated={loadData}
          />
        </div>

        <div id="student-tickets" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-extrabold tracking-tighter">
              Real-Time Complaint Tracker ({complaints.length})
            </h2>
          </div>

          <div className="space-y-4">
            {complaints.map((c) => {
              const stageIdx = STAGES.indexOf(c.status);
              const isExpanded = expandedTicketId === c._id;
              return (
                <div
                  key={c._id}
                  className="bg-white border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="bg-black text-nb-yellow font-heading text-xs font-extrabold px-2.5 py-0.5 rounded-lg">
                          {c.ticketId}
                        </span>
                        <span className="bg-nb-sage border border-black font-heading text-xs font-bold px-2.5 py-0.5 rounded-lg">
                          {c.category}
                        </span>
                        <span className="bg-nb-yellow border border-black font-heading text-xs font-bold px-2.5 py-0.5 rounded-lg">
                          {c.priority}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-extrabold tracking-tighter text-black">
                        {c.title}
                      </h3>
                    </div>

                    <div className="text-right">
                      <div className="font-heading text-xs font-extrabold bg-nb-muted border border-black px-2.5 py-1 rounded-lg">
                        ETA: {c.aiPredictedEtaHours || 6} hrs
                      </div>
                      {c.assignedTo && (
                        <div className="font-body text-xs text-black/75 mt-1">
                          Tech: <strong>{c.assignedTo.name}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 4-Stage Neo-Brutalist Progress Bar */}
                  <div className="grid grid-cols-4 gap-2 my-3">
                    {STAGES.map((stage, idx) => (
                      <div
                        key={stage}
                        className={`border-2 border-black rounded-xl py-1.5 px-2 text-center font-heading text-[11px] font-extrabold ${
                          idx <= stageIdx
                            ? 'bg-nb-yellow text-black'
                            : 'bg-nb-muted text-black/45'
                        }`}
                      >
                        {stage}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedTicketId(isExpanded ? null : c._id)}
                    className="font-body text-xs font-bold text-black flex items-center gap-1 hover:underline"
                  >
                    {isExpanded ? (
                      <>
                        Hide Audit Timeline <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        View Audit Timeline ({c.timeline?.length || 0}) <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t-2 border-black/15 space-y-2">
                      {(c.timeline || []).map((t, i) => (
                        <div key={i} className="flex items-start justify-between gap-3 text-xs">
                          <div>
                            <strong className="font-heading">{t.status}:</strong>{' '}
                            <span className="font-body text-black/80">{t.note}</span>
                          </div>
                          <span className="font-body text-black/55 shrink-0">
                            {new Date(t.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Smart Mess Hub */}
      <section id="student-mess" className="bg-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000]">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-nb-yellow border-2 border-black rounded-xl flex items-center justify-center">
              <Utensils className="w-5 h-5 text-black" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-tighter">
                Smart Mess Hub — 7-Day Menu & Ratings
              </h2>
              <p className="font-body text-xs text-black/70">
                Rate meals 1–5 stars to help the Warden optimize weekly menus.
              </p>
            </div>
          </div>

          {currentMenu && (
            <div className="bg-nb-charcoal text-nb-star px-4 py-2 border-2 border-black rounded-xl font-heading text-sm font-extrabold flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-nb-star" />
              {currentMenu.day} Avg: {currentMenu.averageRating || 0} / 5
            </div>
          )}
        </div>

        {/* 7-Day Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {menus.map((m) => (
            <button
              key={m.day}
              type="button"
              onClick={() => setSelectedDay(m.day)}
              className={`px-4 py-2 border-2 border-black rounded-xl font-heading text-xs font-extrabold transition-colors ${
                selectedDay === m.day
                  ? 'bg-nb-yellow text-black shadow-[3px_3px_0px_0px_#000000]'
                  : 'bg-nb-muted text-black hover:bg-white'
              }`}
            >
              {m.day}
            </button>
          ))}
        </div>

        {currentMenu && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as const).map((meal) => (
              <div
                key={meal}
                className="bg-nb-muted border-2 border-black rounded-xl p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-heading text-sm font-extrabold uppercase">{meal}</span>
                    <span className="font-body text-[11px] font-bold text-black/65">
                      {currentMenu.timings?.[meal]}
                    </span>
                  </div>
                  <p className="font-body text-sm text-black font-medium mb-4">
                    {currentMenu[meal]}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/20 flex items-center justify-between">
                  <span className="font-body text-[11px] font-bold">Rate:</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        type="button"
                        disabled={ratingBusy === `${currentMenu.day}-${meal}`}
                        onClick={() => handleRateMeal(currentMenu.day, meal, score)}
                        className="p-1 hover:scale-110 transition-transform"
                        title={`Rate ${score} stars`}
                      >
                        <Star className="w-4 h-4 fill-nb-star text-black" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Digital Hostel Vault */}
      <DigitalHostelVault
        activeTicketsCount={activeTickets}
        noticesCount={notices.length}
        gateLogsCount={gateLogsCount}
        onSelectFolder={(sec) => {
          const targetId =
            sec === 'mess'
              ? 'student-mess'
              : sec === 'notices'
                ? 'student-notices'
                : 'student-tickets';
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Official Notices Feed */}
      <section id="student-notices" className="bg-nb-sage border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex items-center gap-2.5 mb-4">
          <Bell className="w-5 h-5 text-black" />
          <h2 className="font-heading text-2xl font-extrabold tracking-tighter">
            Official Hostel Notices
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notices.map((n) => (
            <div
              key={n._id}
              className="bg-white border-2 border-black rounded-xl p-4 shadow-[4px_4px_0px_0px_#000000]"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="bg-nb-yellow border border-black rounded-lg px-2.5 py-0.5 font-heading text-xs font-extrabold">
                  {n.category}
                </span>
                {n.pinned && (
                  <span className="bg-black text-nb-yellow rounded-lg px-2 py-0.5 font-heading text-[10px] font-extrabold flex items-center gap-1">
                    <Pin className="w-3 h-3" /> PINNED
                  </span>
                )}
              </div>
              <h3 className="font-heading text-lg font-extrabold tracking-tighter mb-1">
                {n.title}
              </h3>
              <p className="font-body text-xs text-black/80 leading-relaxed">{n.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
