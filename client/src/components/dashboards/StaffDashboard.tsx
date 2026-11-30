import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  Lightbulb,
  Play,
  Sparkles,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast';

interface StaffComplaint {
  _id: string;
  ticketId: string;
  title: string;
  category: string;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
  priority: string;
  roomNumber: string;
  hostelBlock: string;
  aiSuggestion?: string;
}

const CATEGORY_ICON: Record<string, typeof Zap> = {
  Electrical: Zap,
  Plumbing: Droplets,
  'Wi-Fi': Wifi,
  Cleanliness: Sparkles,
};

export default function StaffDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<StaffComplaint[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    try {
      const res = await api.get('/complaints');
      setJobs(res.data.complaints || []);
    } catch {
      showToast('Failed to load maintenance job queue.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const updateStatus = async (id: string, status: 'In Progress' | 'Resolved') => {
    setBusyId(id);
    try {
      await api.patch(`/complaints/${id}/status`, {
        status,
        note: `Technician ${user?.name || 'Staff'} marked job ${status}.`,
      });
      showToast(`Job updated to ${status}!`);
      loadJobs();
    } catch {
      showToast('Could not update job status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const activeJobs = jobs.filter((j) => j.status !== 'Resolved');
  const completedCount = jobs.filter((j) => j.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      <div className="bg-nb-charcoal text-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000] flex items-center justify-between gap-4 flex-wrap">
        <div>
          <span className="bg-nb-yellow text-black font-heading text-xs font-extrabold uppercase px-3 py-1 rounded-lg">
            {user?.specialization || 'Maintenance'} Specialist
          </span>
          <h1 className="font-heading text-3xl font-extrabold tracking-tighter mt-2">
            {user?.name} — Mobile Job Queue
          </h1>
        </div>
        <div className="flex gap-3">
          <div className="bg-nb-yellow text-black border-2 border-black rounded-xl px-4 py-2 text-center">
            <div className="font-heading text-2xl font-extrabold">{activeJobs.length}</div>
            <div className="font-body text-[11px] font-bold uppercase">Pending</div>
          </div>
          <div className="bg-nb-sage text-black border-2 border-black rounded-xl px-4 py-2 text-center">
            <div className="font-heading text-2xl font-extrabold">{completedCount}</div>
            <div className="font-body text-[11px] font-bold uppercase">Done</div>
          </div>
        </div>
      </div>

      {/* High-Contrast Icon-Driven Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activeJobs.map((job) => {
          const Icon = CATEGORY_ICON[job.category] || Wrench;
          return (
            <div
              key={job._id}
              className="bg-white border-2 border-black rounded-2xl p-6 shadow-[8px_8px_0px_0px_#000000] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-nb-yellow border-2 border-black rounded-xl flex items-center justify-center shrink-0">
                      <Icon className="w-7 h-7 text-black" />
                    </div>
                    <div>
                      <div className="font-heading text-2xl font-extrabold tracking-tighter">
                        {job.hostelBlock} · Room {job.roomNumber}
                      </div>
                      <div className="font-body text-xs font-bold text-black/65">
                        {job.ticketId} · {job.category}
                      </div>
                    </div>
                  </div>
                  <span className="bg-black text-nb-yellow px-3 py-1 rounded-xl font-heading text-xs font-extrabold uppercase">
                    {job.priority}
                  </span>
                </div>

                <h3 className="font-heading text-lg font-extrabold tracking-tighter mb-2">
                  {job.title}
                </h3>

                {job.aiSuggestion && (
                  <div className="bg-nb-sage border-2 border-black rounded-xl p-3 flex items-start gap-2">
                    <Lightbulb className="w-5 h-5 text-black shrink-0 mt-0.5" />
                    <p className="font-body text-xs font-bold text-black">{job.aiSuggestion}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={busyId === job._id || job.status === 'In Progress'}
                  onClick={() => updateStatus(job._id, 'In Progress')}
                  className={`py-3.5 px-4 border-2 border-black rounded-xl font-heading font-extrabold text-sm flex items-center justify-center gap-2 ${
                    job.status === 'In Progress'
                      ? 'bg-nb-yellow text-black'
                      : 'bg-nb-muted text-black hover:bg-nb-yellow'
                  }`}
                >
                  <Play className="w-4 h-4" />
                  {job.status === 'In Progress' ? 'WORKING...' : 'START WORK'}
                </button>

                <button
                  type="button"
                  disabled={busyId === job._id}
                  onClick={() => updateStatus(job._id, 'Resolved')}
                  className="nb-btn py-3.5 px-4 font-heading font-extrabold text-sm flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> MARK RESOLVED
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
