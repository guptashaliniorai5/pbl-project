import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AlertTriangle,
  BellPlus,
  Bot,
  Cpu,
  DoorOpen,
  Radar,
  ShieldCheck,
  Utensils,
  Wrench,
} from 'lucide-react';
import api from '../../lib/api';
import { useToast } from '../Toast';

interface ComplaintItem {
  _id: string;
  ticketId: string;
  title: string;
  category: string;
  status: string;
  priority: string;
  roomNumber: string;
  hostelBlock: string;
  aiPredictedEtaHours?: number;
  assignedTo?: { _id: string; name: string; specialization?: string } | null;
}

interface StaffUser {
  _id: string;
  name: string;
  specialization: string;
}

interface AnomalyAlert {
  id: string;
  hostelBlock: string;
  floor: number;
  category: string;
  incidentCount14d: number;
  openTickets: number;
  affectedRooms: string[];
  riskScore: number;
  severity: string;
  recommendation: string;
}

interface InsightsPayload {
  maintenance: {
    anomaliesDetected: number;
    alerts: AnomalyAlert[];
  };
  mess: {
    highestRatedMeal: { day: string; mealType: string; averageScore: number } | null;
    lowestRatedMeal: { day: string; mealType: string; averageScore: number } | null;
    suggestions: string[];
  };
  modelMetrics: {
    categoryAccuracy: number;
    priorityAccuracy: number;
    etaMAE: number;
    trainingSamples: number;
    testSamples: number;
    algorithm: string;
  };
}

interface RoomItem {
  _id: string;
  roomNumber: string;
  hostelBlock: string;
  floor: number;
  capacity: number;
  occupants: { name: string }[];
  status: string;
  monthlyFee: number;
  feeStatusSummary?: { status: string; dueAmount: number };
}

interface GateLogItem {
  _id: string;
  type: string;
  visitorName: string;
  purpose: string;
  timestamp: string;
  studentId?: { name: string; roomNumber: string; hostelBlock: string };
}

interface MessMenuItem {
  day: string;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
}

export default function WardenDashboard() {
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [insights, setInsights] = useState<InsightsPayload | null>(null);
  const [overview, setOverview] = useState<{
    totalTickets: number;
    openTickets: number;
    avgResolutionHours: number;
    paperworkSavedPercent: number;
    categoryBreakdown: { category: string; count: number }[];
  } | null>(null);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [gateLogs, setGateLogs] = useState<GateLogItem[]>([]);
  const [menus, setMenus] = useState<MessMenuItem[]>([]);

  // Filters & inline staff selection
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedStaffMap, setSelectedStaffMap] = useState<Record<string, string>>({});

  // Management Tabs
  const [activeTab, setActiveTab] = useState<'notice' | 'mess' | 'rooms' | 'gate'>('notice');

  // Notice form
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('Urgent');
  const [noticePinned, setNoticePinned] = useState(true);

  // Mess edit form
  const [messDay, setMessDay] = useState('Monday');
  const [messLunch, setMessLunch] = useState('');
  const [messDinner, setMessDinner] = useState('');

  // Gate log form
  const [gateType, setGateType] = useState<'Visitor' | 'Entry' | 'Exit'>('Visitor');
  const [visitorName, setVisitorName] = useState('');
  const [gatePurpose, setGatePurpose] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [cRes, sRes, iRes, aRes, rRes, gRes, mRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/complaints/staff-list'),
        api.get('/ai/insights'),
        api.get('/analytics/overview'),
        api.get('/rooms'),
        api.get('/gatelogs'),
        api.get('/mess'),
      ]);
      setComplaints(cRes.data.complaints || []);
      setStaffList(sRes.data.staff || []);
      setInsights(iRes.data);
      setOverview(aRes.data);
      setRooms(rRes.data.rooms || []);
      setGateLogs(gRes.data.logs || []);
      const fetchedMenus: MessMenuItem[] = mRes.data.menus || [];
      setMenus(fetchedMenus);
      if (fetchedMenus.length > 0 && !messLunch) {
        setMessLunch(fetchedMenus[0].lunch);
        setMessDinner(fetchedMenus[0].dinner);
      }
    } catch {
      showToast('Failed to load Warden Console data.', 'error');
    }
  }, [messLunch, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAssign = async (complaintId: string) => {
    const staffId = selectedStaffMap[complaintId] || undefined;
    try {
      const res = await api.patch(`/complaints/${complaintId}/assign`, { staffId });
      showToast(`Assigned ${res.data.complaint.ticketId} to ${res.data.complaint.assignedTo?.name}`);
      loadAll();
    } catch {
      showToast('Failed to assign technician.', 'error');
    }
  };

  const handleCreatePreventive = async (alert: AnomalyAlert) => {
    try {
      await api.post('/complaints', {
        title: `Preventive Audit: ${alert.hostelBlock} Floor ${alert.floor} ${alert.category}`,
        description: `AI Radar detected ${alert.incidentCount14d} repeat incidents (${alert.affectedRooms.join(', ')}). Action: ${alert.recommendation}`,
        category: alert.category,
        priority: 'High',
        hostelBlock: alert.hostelBlock,
        roomNumber: `${alert.floor}00`,
      });
      showToast(`Preventive ticket created for ${alert.hostelBlock} Floor ${alert.floor}`);
      loadAll();
    } catch {
      showToast('Could not create preventive ticket.', 'error');
    }
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/notices', {
        title: noticeTitle,
        content: noticeContent,
        category: noticeCategory,
        pinned: noticePinned,
      });
      setNoticeTitle('');
      setNoticeContent('');
      showToast('Official notice published!');
    } catch {
      showToast('Failed to publish notice.', 'error');
    }
  };

  const handleUpdateMess = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/mess/${messDay}`, {
        lunch: messLunch,
        dinner: messDinner,
      });
      showToast(`Updated ${messDay} Mess Menu!`);
      loadAll();
    } catch {
      showToast('Failed to update Mess Menu.', 'error');
    }
  };

  const handleCreateGateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/gatelogs', {
        type: gateType,
        visitorName,
        purpose: gatePurpose,
      });
      setVisitorName('');
      setGatePurpose('');
      showToast('Gate log recorded!');
      loadAll();
    } catch {
      showToast('Failed to record gate log.', 'error');
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    if (statusFilter !== 'All' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
    if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
    return true;
  });

  const statusChartData = ['Submitted', 'Assigned', 'In Progress', 'Resolved'].map((st) => ({
    status: st,
    count: complaints.filter((c) => c.status === st).length,
  }));

  return (
    <div className="space-y-8">
      {/* Header + Top KPIs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
            Warden Command Console
          </h1>
          <p className="font-body text-sm text-black/75">
            AI predictive radar, 1-click technician dispatch, and paperless campus operations.
          </p>
        </div>
        {overview && (
          <div className="flex flex-wrap gap-3">
            <div className="bg-nb-yellow border-2 border-black rounded-xl px-4 py-2 shadow-[4px_4px_0px_0px_#000000]">
              <span className="font-body text-[11px] font-bold uppercase block">Open Tickets</span>
              <span className="font-heading text-xl font-extrabold">{overview.openTickets}</span>
            </div>
            <div className="bg-white border-2 border-black rounded-xl px-4 py-2 shadow-[4px_4px_0px_0px_#000000]">
              <span className="font-body text-[11px] font-bold uppercase block">Avg Fix Time</span>
              <span className="font-heading text-xl font-extrabold">{overview.avgResolutionHours}h</span>
            </div>
            <div className="bg-nb-sage border-2 border-black rounded-xl px-4 py-2 shadow-[4px_4px_0px_0px_#000000]">
              <span className="font-body text-[11px] font-bold uppercase block">Paper Saved</span>
              <span className="font-heading text-xl font-extrabold">{overview.paperworkSavedPercent}%</span>
            </div>
          </div>
        )}
      </div>

      {/* AI PREDICTIVE MAINTENANCE RADAR (Charcoal + Yellow) */}
      <section className="bg-nb-charcoal text-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000] space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-nb-yellow text-black border-2 border-black rounded-xl flex items-center justify-center">
              <Radar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-tighter text-nb-yellow">
                AI Predictive Maintenance Radar
              </h2>
              <p className="font-body text-xs text-nb-sage">
                14-day repeat cluster detection + live trained Naive Bayes & Ridge Regression metrics
              </p>
            </div>
          </div>
          <span className="bg-nb-dark border border-nb-yellow text-nb-yellow px-3 py-1 rounded-xl font-heading text-xs font-extrabold">
            {insights?.maintenance.anomaliesDetected ?? 0} ANOMALIES DETECTED
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recurring Fault Alerts */}
          <div className="lg:col-span-6 space-y-3">
            <div className="font-heading text-xs font-extrabold uppercase text-nb-sage">
              Detected Recurring Fault Clusters
            </div>
            {(insights?.maintenance.alerts || []).length === 0 ? (
              <div className="bg-nb-dark border border-white/20 rounded-xl p-4 text-sm text-nb-sage">
                No repeat fault clusters detected in the last 14 days.
              </div>
            ) : (
              insights?.maintenance.alerts.map((al) => (
                <div
                  key={al.id}
                  className="bg-nb-dark border-2 border-nb-yellow rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="bg-nb-yellow text-black font-heading text-[10px] font-extrabold px-2 py-0.5 rounded-md mr-2">
                        RISK {al.riskScore}/100
                      </span>
                      <span className="font-heading text-base font-extrabold text-white">
                        {al.hostelBlock} · Floor {al.floor} · {al.category}
                      </span>
                    </div>
                    <span className="font-body text-xs text-nb-yellow font-bold shrink-0">
                      {al.incidentCount14d} tickets / 14d
                    </span>
                  </div>
                  <p className="font-body text-xs text-white/85">{al.recommendation}</p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-body text-[11px] text-nb-sage">
                      Rooms: {al.affectedRooms.join(', ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCreatePreventive(al)}
                      className="bg-nb-yellow text-black px-3 py-1.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold hover:bg-white transition-colors"
                    >
                      + Create Preventive Ticket
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Trained ML Model Metrics + Smart Mess Advisor */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-nb-dark border-2 border-white/25 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-4 h-4 text-nb-yellow" />
                <span className="font-heading text-sm font-extrabold text-nb-yellow">
                  Live Trained ML Model (`trained_model.json`)
                </span>
              </div>
              {insights?.modelMetrics && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-nb-charcoal border border-white/20 rounded-lg p-2.5">
                    <div className="text-[10px] text-nb-sage uppercase font-bold">Category Acc</div>
                    <div className="font-heading text-lg font-extrabold text-nb-yellow">
                      {insights.modelMetrics.categoryAccuracy}%
                    </div>
                  </div>
                  <div className="bg-nb-charcoal border border-white/20 rounded-lg p-2.5">
                    <div className="text-[10px] text-nb-sage uppercase font-bold">Priority Acc</div>
                    <div className="font-heading text-lg font-extrabold text-white">
                      {insights.modelMetrics.priorityAccuracy}%
                    </div>
                  </div>
                  <div className="bg-nb-charcoal border border-white/20 rounded-lg p-2.5">
                    <div className="text-[10px] text-nb-sage uppercase font-bold">ETA MAE</div>
                    <div className="font-heading text-lg font-extrabold text-nb-yellow">
                      {insights.modelMetrics.etaMAE}h
                    </div>
                  </div>
                  <div className="bg-nb-charcoal border border-white/20 rounded-lg p-2.5">
                    <div className="text-[10px] text-nb-sage uppercase font-bold">Dataset</div>
                    <div className="font-heading text-lg font-extrabold text-white">
                      {insights.modelMetrics.trainingSamples + insights.modelMetrics.testSamples}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-nb-sage text-black border-2 border-black rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Bot className="w-4 h-4 text-black" />
                <span className="font-heading text-sm font-extrabold">Smart Mess Advisor</span>
              </div>
              {insights?.mess.lowestRatedMeal && (
                <p className="font-body text-xs mb-2">
                  <strong>Lowest Rated:</strong> {insights.mess.lowestRatedMeal.day}{' '}
                  {insights.mess.lowestRatedMeal.mealType} ({insights.mess.lowestRatedMeal.averageScore}/5)
                  {insights.mess.highestRatedMeal && (
                    <>
                      {' '}· <strong>Top Rated:</strong> {insights.mess.highestRatedMeal.day}{' '}
                      {insights.mess.highestRatedMeal.mealType} ({insights.mess.highestRatedMeal.averageScore}/5)
                    </>
                  )}
                </p>
              )}
              <ul className="space-y-1 font-body text-xs">
                {(insights?.mess.suggestions || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ANALYTICS CHARTS (Recharts flat Neo-Brutalist) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]">
          <h3 className="font-heading text-xl font-extrabold tracking-tighter mb-4">
            Complaints by Category
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.categoryBreakdown || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#000000" strokeOpacity={0.15} />
                <XAxis dataKey="category" tick={{ fill: '#000', fontSize: 12, fontWeight: 700 }} />
                <YAxis tick={{ fill: '#000', fontSize: 12, fontWeight: 700 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '2px solid #000',
                    borderRadius: '10px',
                    boxShadow: '4px 4px 0px #000',
                  }}
                />
                <Bar dataKey="count" fill="#ffe17c" stroke="#000000" strokeWidth={2} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border-2 border-black rounded-2xl p-5 shadow-[4px_4px_0px_0px_#000000]">
          <h3 className="font-heading text-xl font-extrabold tracking-tighter mb-4">
            Resolution Pipeline Distribution
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#000000" strokeOpacity={0.15} />
                <XAxis dataKey="status" tick={{ fill: '#000', fontSize: 12, fontWeight: 700 }} />
                <YAxis tick={{ fill: '#000', fontSize: 12, fontWeight: 700 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '2px solid #000',
                    borderRadius: '10px',
                    boxShadow: '4px 4px 0px #000',
                  }}
                />
                <Bar dataKey="count" fill="#b7c6c2" stroke="#000000" strokeWidth={2} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* INCOMING TICKET QUEUE & 1-CLICK DISPATCH */}
      <section className="bg-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000]">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
          <h2 className="font-heading text-2xl font-extrabold tracking-tighter">
            Incoming Ticket Queue & 1-Click Dispatch ({filteredComplaints.length})
          </h2>

          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border-2 border-black rounded-xl px-3 py-1.5 font-body text-xs font-bold bg-nb-muted"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border-2 border-black rounded-xl px-3 py-1.5 font-body text-xs font-bold bg-nb-muted"
            >
              <option value="All">All Categories</option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Wi-Fi">Wi-Fi</option>
              <option value="Cleanliness">Cleanliness</option>
              <option value="Other">Other</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border-2 border-black rounded-xl px-3 py-1.5 font-body text-xs font-bold bg-nb-muted"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-nb-charcoal text-white border-b-2 border-black">
                <th className="p-3 font-heading text-xs uppercase">Ticket</th>
                <th className="p-3 font-heading text-xs uppercase">Location</th>
                <th className="p-3 font-heading text-xs uppercase">Category / Priority</th>
                <th className="p-3 font-heading text-xs uppercase">Status</th>
                <th className="p-3 font-heading text-xs uppercase">Assign Technician</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.slice(0, 12).map((c) => (
                <tr key={c._id} className="border-b border-black/20 hover:bg-nb-muted/60">
                  <td className="p-3">
                    <div className="font-heading text-xs font-extrabold">{c.ticketId}</div>
                    <div className="font-body text-xs text-black/80 max-w-xs truncate">{c.title}</div>
                  </td>
                  <td className="p-3 font-body text-xs font-bold">
                    {c.hostelBlock} · {c.roomNumber}
                  </td>
                  <td className="p-3">
                    <span className="bg-nb-sage border border-black rounded-md px-2 py-0.5 font-heading text-[11px] font-bold mr-1">
                      {c.category}
                    </span>
                    <span className="bg-nb-yellow border border-black rounded-md px-2 py-0.5 font-heading text-[11px] font-bold">
                      {c.priority}
                    </span>
                  </td>
                  <td className="p-3 font-heading text-xs font-extrabold">{c.status}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedStaffMap[c._id] ?? c.assignedTo?._id ?? ''}
                        onChange={(e) =>
                          setSelectedStaffMap((prev) => ({ ...prev, [c._id]: e.target.value }))
                        }
                        className="border-2 border-black rounded-lg px-2 py-1 font-body text-xs bg-white"
                      >
                        <option value="">Auto-Match ({c.category})</option>
                        {staffList.map((st) => (
                          <option key={st._id} value={st._id}>
                            {st.name} ({st.specialization})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssign(c._id)}
                        className="bg-black text-nb-yellow px-3 py-1.5 border-2 border-black rounded-xl font-heading text-xs font-extrabold hover:bg-nb-yellow hover:text-black transition-colors shrink-0"
                      >
                        Assign Now
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* MANAGEMENT TABS: Notice | Mess | Rooms | Gate Logs */}
      <section className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'notice', label: 'Publish Notice', icon: BellPlus },
            { id: 'mess', label: 'Update Mess Menu', icon: Utensils },
            { id: 'rooms', label: 'Rooms & Fees', icon: ShieldCheck },
            { id: 'gate', label: 'Gate & Visitor Logs', icon: DoorOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 border-2 border-black rounded-xl font-heading text-xs font-extrabold flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-nb-yellow text-black shadow-[3px_3px_0px_0px_#000000]'
                    : 'bg-nb-muted text-black'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'notice' && (
          <form onSubmit={handlePublishNotice} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Notice Title"
                className="border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
              />
              <select
                value={noticeCategory}
                onChange={(e) => setNoticeCategory(e.target.value)}
                className="border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm font-bold"
              >
                <option value="Urgent">Urgent</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Mess">Mess</option>
                <option value="Event">Event</option>
                <option value="Rules">Rules</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={noticeContent}
              onChange={(e) => setNoticeContent(e.target.value)}
              placeholder="Write official hostel announcement..."
              className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 font-body text-sm font-bold">
                <input
                  type="checkbox"
                  checked={noticePinned}
                  onChange={(e) => setNoticePinned(e.target.checked)}
                />
                Pin Notice to Top
              </label>
              <button type="submit" className="nb-btn px-6 py-2.5 font-heading text-sm font-extrabold">
                Publish Notice
              </button>
            </div>
          </form>
        )}

        {activeTab === 'mess' && (
          <form onSubmit={handleUpdateMess} className="space-y-4 max-w-2xl">
            <select
              value={messDay}
              onChange={(e) => {
                const d = e.target.value;
                setMessDay(d);
                const found = menus.find((m) => m.day === d);
                if (found) {
                  setMessLunch(found.lunch);
                  setMessDinner(found.dinner);
                }
              }}
              className="border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm font-bold"
            >
              {menus.map((m) => (
                <option key={m.day} value={m.day}>
                  {m.day}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={messLunch}
              onChange={(e) => setMessLunch(e.target.value)}
              placeholder="Lunch Menu"
              className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
            />
            <input
              type="text"
              value={messDinner}
              onChange={(e) => setMessDinner(e.target.value)}
              placeholder="Dinner Menu"
              className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
            />
            <button type="submit" className="nb-btn px-6 py-2.5 font-heading text-sm font-extrabold">
              Save {messDay} Menu
            </button>
          </form>
        )}

        {activeTab === 'rooms' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rooms.map((r) => (
              <div key={r._id} className="bg-nb-muted border-2 border-black rounded-xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-heading text-lg font-extrabold">
                    {r.hostelBlock} · {r.roomNumber}
                  </span>
                  <span className="bg-nb-yellow border border-black rounded-md px-2 py-0.5 font-heading text-[10px] font-extrabold">
                    {r.status}
                  </span>
                </div>
                <div className="font-body text-xs text-black/75">
                  Occupancy: {r.occupants.length}/{r.capacity} · ₹{r.monthlyFee}/mo
                </div>
                <div className="font-heading text-xs font-bold mt-2">
                  Fees: {r.feeStatusSummary?.status || 'Paid'}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'gate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleCreateGateLog} className="lg:col-span-5 space-y-3">
              <select
                value={gateType}
                onChange={(e) => setGateType(e.target.value as 'Visitor' | 'Entry' | 'Exit')}
                className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm font-bold"
              >
                <option value="Visitor">Visitor</option>
                <option value="Exit">Exit</option>
                <option value="Entry">Entry</option>
              </select>
              {gateType === 'Visitor' && (
                <input
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Visitor Name (e.g., Parent)"
                  className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
                />
              )}
              <input
                type="text"
                required
                value={gatePurpose}
                onChange={(e) => setGatePurpose(e.target.value)}
                placeholder="Purpose (e.g., Alpha 1 Market / Parent Visit)"
                className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 font-body text-sm"
              />
              <button type="submit" className="nb-btn px-5 py-2.5 font-heading text-sm font-extrabold flex items-center gap-2">
                <Wrench className="w-4 h-4" /> Log Gate Entry
              </button>
            </form>

            <div className="lg:col-span-7 space-y-2 max-h-64 overflow-y-auto">
              {gateLogs.map((g) => (
                <div key={g._id} className="bg-nb-muted border-2 border-black rounded-xl p-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="bg-black text-nb-yellow px-2 py-0.5 rounded-md font-heading text-[10px] font-extrabold mr-2">
                      {g.type}
                    </span>
                    <span className="font-heading text-sm font-bold">
                      {g.visitorName ? `${g.visitorName} — ` : ''}
                      {g.purpose}
                    </span>
                  </div>
                  <span className="font-body text-xs text-black/65 shrink-0">
                    {new Date(g.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
