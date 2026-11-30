import { Utensils, Bell, Ticket, ShieldCheck } from 'lucide-react';
import InteractiveFolder from './brutalist/InteractiveFolder';

interface DigitalHostelVaultProps {
  activeTicketsCount?: number;
  noticesCount?: number;
  gateLogsCount?: number;
  onSelectRegister?: (registerKey: 'mess' | 'notices' | 'tickets' | 'gate') => void;
  onSelectFolder?: (registerKey: 'mess' | 'notices' | 'tickets' | 'gate') => void;
}

export default function DigitalHostelVault({
  activeTicketsCount,
  noticesCount,
  gateLogsCount,
  onSelectRegister,
  onSelectFolder,
}: DigitalHostelVaultProps) {
  const handleSelect = onSelectFolder || onSelectRegister;
  return (
    <section className="bg-nb-muted border-t-2 border-b-2 border-black py-14 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-block bg-nb-charcoal text-nb-yellow px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider mb-3">
              Zero Paperwork Architecture
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold tracking-tighter text-black">
              Digital Hostel Vault
            </h2>
          </div>
          <p className="text-sm font-medium text-black/75 max-w-md">
            Click any register folder to pop open live digital records replacing physical hostel
            logbooks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 justify-items-center">
          <InteractiveFolder
            color="#ffe17c"
            label="MESS MENUS"
            badge="7 DAYS"
            onOpenModal={handleSelect ? () => handleSelect('mess') : undefined}
            items={[
              {
                title: 'Breakfast · 07:30',
                subtitle: 'Aloo Paratha & Curd',
                icon: <Utensils className="w-3.5 h-3.5" />,
              },
              {
                title: 'Lunch · 12:30',
                subtitle: 'Rajma, Jeera Rice',
                icon: <Utensils className="w-3.5 h-3.5" />,
              },
              {
                title: 'Dinner · 07:45',
                subtitle: 'Kadhai Paneer & Roti',
                icon: <Utensils className="w-3.5 h-3.5" />,
              },
            ]}
          />

          <InteractiveFolder
            color="#b7c6c2"
            label="NOTICES"
            badge={noticesCount !== undefined ? `${noticesCount} LIVE` : 'WARDEN'}
            onOpenModal={handleSelect ? () => handleSelect('notices') : undefined}
            items={[
              {
                title: 'Block B Stabilizer',
                subtitle: 'Tomorrow 11:00 AM',
                icon: <Bell className="w-3.5 h-3.5" />,
              },
              {
                title: 'Floor 3 Wi-Fi Patch',
                subtitle: 'PoE Firmware Upgrade',
                icon: <Bell className="w-3.5 h-3.5" />,
              },
              {
                title: 'PBL Late Gate Pass',
                subtitle: 'Extended till 11 PM',
                icon: <Bell className="w-3.5 h-3.5" />,
              },
            ]}
          />

          <InteractiveFolder
            color="#171e19"
            label="TICKET LOGS"
            badge={activeTicketsCount !== undefined ? `${activeTicketsCount} OPEN` : 'LIVE'}
            onOpenModal={handleSelect ? () => handleSelect('tickets') : undefined}
            items={[
              {
                title: 'HOS-2026009',
                subtitle: 'MCB Trip · In Progress',
                icon: <Ticket className="w-3.5 h-3.5" />,
              },
              {
                title: 'HOS-2026001',
                subtitle: 'Floor 3 Wi-Fi · Assigned',
                icon: <Ticket className="w-3.5 h-3.5" />,
              },
              {
                title: 'HOS-2026017',
                subtitle: 'Tap Leak · Assigned',
                icon: <Ticket className="w-3.5 h-3.5" />,
              },
            ]}
          />

          <InteractiveFolder
            color="#ffe17c"
            label="GATE & RULES"
            badge={gateLogsCount !== undefined ? `${gateLogsCount} LOGS` : 'SECURITY'}
            onOpenModal={handleSelect ? () => handleSelect('gate') : undefined}
            items={[
              {
                title: 'Curfew · 10:00 PM',
                subtitle: 'Weekdays Main Gate',
                icon: <ShieldCheck className="w-3.5 h-3.5" />,
              },
              {
                title: 'Alpha 1 Market',
                subtitle: 'Exit 17:10 · Entry 19:20',
                icon: <ShieldCheck className="w-3.5 h-3.5" />,
              },
              {
                title: 'Visitor Pass',
                subtitle: 'Parent ID Verified',
                icon: <ShieldCheck className="w-3.5 h-3.5" />,
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
