import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { NOT_RECORDED, TIME_SLOTS, formatGivenAt, formatSlot } from '../utils/appointments';

export interface AppointmentLead {
  id: number;
  patient_name: string;
  patient_phone: string;
  branch: string;
  status: string;
  service_requested?: string | null;
  concern_type?: string | null;
  appointment_date?: string | null;
  appointment_time?: string | null;
  appointment_given_by?: string | null;
  appointment_given_at?: string | null;
}

type Period = 'today' | 'upcoming' | 'past' | 'undated';

interface AppointmentsReportProps<T extends AppointmentLead> {
  leads: T[];
  onManage: (lead: T) => void;
}

const slotOrder = (lead: AppointmentLead) =>
  `${lead.appointment_date ?? ''} ${String(TIME_SLOTS.indexOf(lead.appointment_time ?? '')).padStart(2, '0')}`;

/** Appointments staff have given, kept apart from the lead reports. Closed leads stay in as past visits. */
export default function AppointmentsReport<T extends AppointmentLead>({ leads, onManage }: AppointmentsReportProps<T>) {
  const [period, setPeriod] = useState<Period>('upcoming');
  const [staff, setStaff] = useState('');

  const today = new Date().toLocaleDateString('en-CA'); // local date as YYYY-MM-DD
  const allGiven = leads
    .filter((l) => l.status === 'Appointment Given' || (l.status === 'Closed' && l.appointment_date))
    .sort((a, b) => slotOrder(a).localeCompare(slotOrder(b)));

  // Appointments per staff member, most first
  const perStaff = new Map<string, number>();
  allGiven.forEach((l) => {
    const name = l.appointment_given_by || NOT_RECORDED;
    perStaff.set(name, (perStaff.get(name) ?? 0) + 1);
  });
  const staffCounts = [...perStaff].sort((a, b) => b[1] - a[1]);
  const activeStaff = perStaff.has(staff) ? staff : '';
  const given = activeStaff ? allGiven.filter((l) => (l.appointment_given_by || NOT_RECORDED) === activeStaff) : allGiven;

  const groups: Record<Period, T[]> = {
    today: given.filter((l) => l.appointment_date === today),
    upcoming: given.filter((l) => l.appointment_date && l.appointment_date >= today),
    past: given.filter((l) => l.appointment_date && l.appointment_date < today).reverse(),
    undated: given.filter((l) => !l.appointment_date)
  };
  const tabs: Array<{ id: Period; label: string }> = [
    { id: 'today', label: 'Today' },
    { id: 'upcoming', label: 'Today & Upcoming' },
    { id: 'past', label: 'Past' },
    // Only older leads can be missing a date, so show this just while there are some
    ...(groups.undated.length ? [{ id: 'undated' as const, label: 'Date Missing' }] : [])
  ];
  const active = tabs.some((t) => t.id === period) ? period : 'upcoming';
  const rows = groups[active];

  return (
    <section aria-label="Appointments Given" style={{ padding: '24px', borderRadius: '12px', border: '1px solid #86efac', borderTop: '4px solid #16a34a', backgroundColor: '#f7fef9', marginBottom: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#15803d', fontSize: '1rem', fontWeight: 'bold' }}>
            <CalendarCheck size={18} /> Appointments Given
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted-charcoal)', margin: '2px 0 16px' }}>Patients with a confirmed date and time</p>
        </div>
        <label style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#15803d', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Given by
          <select value={activeStaff} onChange={(e) => setStaff(e.target.value)} className="form-select" style={{ width: 'auto', padding: '7px 32px 7px 10px', fontSize: '0.82rem' }}>
            <option value="">All staff ({allGiven.length})</option>
            {staffCounts.map(([name, count]) => <option key={name} value={name}>{name} ({count})</option>)}
          </select>
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '12px', marginBottom: '18px' }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={active === t.id}
            onClick={() => setPeriod(t.id)}
            style={{
              padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', backgroundColor: active === t.id ? '#dcfce7' : 'white',
              border: active === t.id ? '2px solid #16a34a' : '1px solid var(--silk-200)'
            }}
          >
            <div style={{ fontSize: '0.72rem', fontWeight: 'bold', color: '#15803d' }}>{t.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#15803d' }}>{groups[t.id].length}</div>
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p style={{ color: 'var(--muted-charcoal)', fontSize: '0.88rem', textAlign: 'center', padding: '12px 0', margin: 0 }}>No appointments here.</p>
      ) : (
        <div style={{ overflow: 'auto', maxHeight: '360px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #bbf7d0', color: 'var(--plum-900)' }}>
                {['Date & Time', 'Patient', 'Treatment', 'Branch', 'Given By', 'Status', ''].map((h) => (
                  <th key={h} style={{ padding: '8px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 'bold', color: '#15803d', whiteSpace: 'nowrap' }}>
                    {l.appointment_date ? formatSlot(l.appointment_date, l.appointment_time) : 'Not entered'}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <div style={{ fontWeight: 'bold', color: 'var(--plum-900)' }}>{l.patient_name}</div>
                    <a href={`tel:${l.patient_phone}`} style={{ fontSize: '0.75rem', color: 'var(--muted-charcoal)' }}>{l.patient_phone}</a>
                  </td>
                  <td style={{ padding: '10px 8px' }}>{l.service_requested || l.concern_type || '—'}</td>
                  <td style={{ padding: '10px 8px' }}>{l.branch}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <div style={{ fontWeight: '600' }}>{l.appointment_given_by || NOT_RECORDED}</div>
                    {l.appointment_given_at && <div style={{ fontSize: '0.72rem', color: 'var(--muted-charcoal)' }}>{formatGivenAt(l.appointment_given_at)}</div>}
                  </td>
                  <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>{l.status}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right' }}>
                    <button type="button" onClick={() => onManage(l)} className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.72rem' }}>Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
