import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Cpu,
  Clock,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Building2,
  FileText,
} from 'lucide-react';
import AnimatedStepper, { Step } from './brutalist/AnimatedStepper';

export interface TriagePrediction {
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

interface LiveAIComplaintWizardProps {
  defaultBlock?: string;
  defaultRoom?: string;
  onTicketCreated?: (ticket: unknown) => void;
  isSandbox?: boolean;
}

const CATEGORIES = ['Electrical', 'Plumbing', 'Wi-Fi', 'Cleanliness', 'Other'];
const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
const SAMPLE_PROMPTS = [
  'Ceiling fan capacitor burnt and MCB tripping in Block B',
  'Floor 3 Wi-Fi router dropping packets during online exam',
  'Geyser pipe leaking hot water continuously in bathroom',
  'Corridor dustbin overflowing near Room 306 since yesterday',
];

export default function LiveAIComplaintWizard({
  defaultBlock = 'Block B',
  defaultRoom = '204',
  onTicketCreated,
  isSandbox = false,
}: LiveAIComplaintWizardProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [block, setBlock] = useState(defaultBlock);
  const [roomNumber, setRoomNumber] = useState(defaultRoom);
  const [categoryOverride, setCategoryOverride] = useState('');
  const [priorityOverride, setPriorityOverride] = useState('');

  const [prediction, setPrediction] = useState<TriagePrediction | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<{
    ticketId: string;
    status: string;
    category: string;
    priority: string;
    eta: number;
  } | null>(null);
  const [submitError, setSubmitError] = useState('');

  const floor = Math.floor(parseInt(roomNumber || '204', 10) / 100) || 2;

  // Debounced 250ms real-time AI triage
  useEffect(() => {
    const combined = `${title} ${description}`.trim();
    if (combined.length < 4) {
      setPrediction(null);
      return;
    }

    const timer = window.setTimeout(async () => {
      setIsPredicting(true);
      try {
        const res = await axios.post('/api/ai/triage', {
          text: combined,
          block,
          floor,
        });
        setPrediction(res.data.prediction);
      } catch {
        // Fallback if backend is offline
      } finally {
        setIsPredicting(false);
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [title, description, block, floor]);

  const effectiveCategory = categoryOverride || prediction?.predictedCategory || 'Electrical';
  const effectivePriority = priorityOverride || prediction?.predictedPriority || 'Medium';

  const handleDispatch = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const token = localStorage.getItem('hostelos_token');
      if (token && !isSandbox) {
        const res = await axios.post(
          '/api/complaints',
          {
            title: title || `${effectiveCategory} issue in ${block} ${roomNumber}`,
            description: description || title,
            category: effectiveCategory,
            priority: effectivePriority,
            roomNumber,
            hostelBlock: block,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const c = res.data.complaint;
        setCreatedTicket({
          ticketId: c.ticketId,
          status: c.status,
          category: c.category,
          priority: c.priority,
          eta: c.aiPredictedEtaHours || prediction?.estimatedResolutionHours || 4,
        });
        onTicketCreated?.(c);
      } else {
        // Interactive Sandbox Preview Receipt (when testing unauthenticated on Landing Page)
        setCreatedTicket({
          ticketId: `HOS-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
          status: 'Submitted',
          category: effectiveCategory,
          priority: effectivePriority,
          eta: prediction?.estimatedResolutionHours || 4.2,
        });
      }
    } catch (err: unknown) {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Could not dispatch complaint. Please check server connection.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdTicket) {
    return (
      <div className="rounded-2xl bg-white border-2 border-black shadow-[8px_8px_0px_0px_#000000] p-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 bg-nb-charcoal text-nb-yellow px-4 py-1.5 rounded-xl text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" /> TICKET DISPATCHED
          </span>
          <span className="bg-nb-yellow nb-border px-3 py-1 rounded-xl text-xs font-extrabold">
            {createdTicket.ticketId}
          </span>
        </div>

        <div>
          <h3 className="font-heading text-3xl font-extrabold tracking-tighter mb-2">
            {title || `${createdTicket.category} Complaint Logged`}
          </h3>
          <p className="text-sm text-black/75">
            {block} · Room {roomNumber} · Est. Resolution: {createdTicket.eta} hrs
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
          {['Submitted', 'Assigned', 'In Progress', 'Resolved'].map((stage, idx) => (
            <div
              key={stage}
              className={`py-2.5 px-2 rounded-xl nb-border ${
                idx === 0 ? 'bg-nb-yellow text-black nb-shadow-sm' : 'bg-nb-muted text-black/60'
              }`}
            >
              {stage}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setCreatedTicket(null);
            setTitle('');
            setDescription('');
            setCategoryOverride('');
            setPriorityOverride('');
          }}
          className="nb-btn !px-6 !py-3 text-sm font-heading font-bold"
        >
          Log Another Issue
        </button>
      </div>
    );
  }

  return (
    <AnimatedStepper
      completeButtonText={submitting ? 'Dispatching...' : 'Dispatch Ticket'}
      onFinalStepCompleted={handleDispatch}
    >
      {/* Step 1: Describe Issue (Real-Time AI Triage) */}
      <Step>
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-black/60">
                Step 1 · Real-Time AI Triage
              </span>
              <h3 className="font-heading text-2xl font-extrabold tracking-tighter">
                Describe Your Hostel Issue
              </h3>
            </div>
            {isPredicting && (
              <span className="bg-nb-yellow nb-border px-3 py-1 rounded-xl text-xs font-bold">
                Analyzing...
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_PROMPTS.map((sample, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setTitle(sample);
                  setDescription(sample);
                }}
                className="text-xs font-bold bg-nb-muted hover:bg-nb-yellow nb-border px-3 py-1.5 rounded-xl transition-colors"
              >
                Try sample #{i + 1}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short summary (e.g., Ceiling fan capacitor burnt)"
              className="w-full px-4 py-3 rounded-xl nb-border bg-white text-black font-medium focus:outline-none focus:bg-nb-muted"
            />
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact symptom, when it started, and any safety concern..."
              className="w-full px-4 py-3 rounded-xl nb-border bg-white text-black font-medium focus:outline-none focus:bg-nb-muted"
            />
          </div>

          {/* Live Sage AI Prediction Panel */}
          <div className="bg-nb-sage nb-border nb-shadow-sm rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 font-heading font-extrabold text-sm">
                <Cpu className="w-4 h-4" /> Live AI Triage Prediction
              </span>
              {prediction && (
                <span className="bg-nb-charcoal text-nb-yellow px-2.5 py-0.5 rounded-xl text-xs font-bold">
                  {prediction.categoryConfidence}% Confidence · {prediction.latencyMs ?? 3}ms
                </span>
              )}
            </div>

            {prediction ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="bg-white nb-border rounded-xl p-2.5">
                    <span className="block text-[11px] font-bold text-black/60 uppercase">
                      Category
                    </span>
                    <span className="font-heading font-extrabold text-base">
                      {prediction.predictedCategory}
                    </span>
                  </div>
                  <div className="bg-nb-yellow nb-border rounded-xl p-2.5">
                    <span className="block text-[11px] font-bold text-black/60 uppercase">
                      Urgency
                    </span>
                    <span className="font-heading font-extrabold text-base flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" /> {prediction.predictedPriority}
                    </span>
                  </div>
                  <div className="bg-white nb-border rounded-xl p-2.5">
                    <span className="block text-[11px] font-bold text-black/60 uppercase">
                      Est. Fix Time
                    </span>
                    <span className="font-heading font-extrabold text-base flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {prediction.estimatedResolutionHours} hrs
                    </span>
                  </div>
                </div>

                {prediction.matchedKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold">Matched Tokens:</span>
                    {prediction.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="bg-white nb-border px-2 py-0.5 rounded-xl text-xs font-bold"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                <div className="bg-white nb-border rounded-xl p-3 text-xs font-medium flex items-start gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Immediate Suggestion:</strong> {prediction.realTimeSuggestion}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium text-black/75">
                Start typing your complaint above to see real-time TF-IDF + Naive Bayes
                classification, ETA estimation, and safety tips.
              </p>
            )}
          </div>
        </div>
      </Step>

      {/* Step 2: Room & Details */}
      <Step>
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-black/60">
              Step 2 · Location & Override
            </span>
            <h3 className="font-heading text-2xl font-extrabold tracking-tighter">
              Confirm Block, Room & Category
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">Hostel Block</label>
              <select
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full px-4 py-3 rounded-xl nb-border bg-white font-bold"
              >
                <option value="Block A">Block A</option>
                <option value="Block B">Block B</option>
                <option value="Block C">Block C</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">Room Number</label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. 204"
                className="w-full px-4 py-3 rounded-xl nb-border bg-white font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Category (AI: {prediction?.predictedCategory || 'Auto'})
              </label>
              <select
                value={categoryOverride}
                onChange={(e) => setCategoryOverride(e.target.value)}
                className="w-full px-4 py-3 rounded-xl nb-border bg-white font-bold"
              >
                <option value="">Use AI Prediction ({prediction?.predictedCategory || 'Auto'})</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1.5">
                Priority (AI: {prediction?.predictedPriority || 'Auto'})
              </label>
              <select
                value={priorityOverride}
                onChange={(e) => setPriorityOverride(e.target.value)}
                className="w-full px-4 py-3 rounded-xl nb-border bg-white font-bold"
              >
                <option value="">Use AI Prediction ({prediction?.predictedPriority || 'Auto'})</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Step>

      {/* Step 3: Review & Dispatch */}
      <Step>
        <div className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-black/60">
              Step 3 · Review & Dispatch
            </span>
            <h3 className="font-heading text-2xl font-extrabold tracking-tighter">
              Ready to Dispatch Ticket
            </h3>
          </div>

          <div className="bg-nb-muted nb-border rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 bg-nb-yellow nb-border px-3 py-1 rounded-xl text-xs font-bold">
                <Building2 className="w-3.5 h-3.5" /> {block} · Room {roomNumber} (Floor {floor})
              </span>
              <span className="bg-nb-charcoal text-white px-3 py-1 rounded-xl text-xs font-bold">
                {effectiveCategory} · {effectivePriority}
              </span>
            </div>

            <div className="flex items-start gap-2 pt-1">
              <FileText className="w-4 h-4 shrink-0 mt-1" />
              <div>
                <p className="font-heading font-bold text-base">
                  {title || `${effectiveCategory} issue in ${block} ${roomNumber}`}
                </p>
                <p className="text-sm text-black/80 mt-1">
                  {description || 'No additional description provided.'}
                </p>
              </div>
            </div>

            <div className="text-xs font-bold pt-2 border-t-2 border-black flex items-center justify-between">
              <span>Recommended Staff: {prediction?.recommendedStaffRole || effectiveCategory}</span>
              <span>Est. ETA: {prediction?.estimatedResolutionHours || 4} hrs</span>
            </div>
          </div>

          {submitError && (
            <div className="bg-nb-yellow nb-border rounded-xl p-3 text-xs font-bold text-black">
              {submitError}
            </div>
          )}
        </div>
      </Step>
    </AnimatedStepper>
  );
}
