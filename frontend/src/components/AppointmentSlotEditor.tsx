import { useState } from 'react';
import { TIME_SLOTS } from '../utils/appointments';

interface AppointmentSlotEditorProps {
  /** Text of the button that opens the editor */
  label: string;
  initialDate: string;
  initialTime: string;
  /** Resolves to true once saved; on false the editor stays open with what was entered */
  onSave: (date: string, time: string) => Promise<boolean>;
}

/** Button that opens a small date and time form for one appointment */
export default function AppointmentSlotEditor({ label, initialDate, initialTime, onSave }: AppointmentSlotEditorProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const start = () => {
    setDate(initialDate);
    setTime(TIME_SLOTS.includes(initialTime) ? initialTime : '');
    setOpen(true);
  };

  const save = async () => {
    if (!date || !time) {
      alert('Please choose the appointment date and time.');
      return;
    }
    setSaving(true);
    const saved = await onSave(date, time);
    setSaving(false);
    if (saved) setOpen(false);
  };

  if (!open) {
    return (
      <button type="button" onClick={start} className="btn btn-outline" style={{ padding: '7px 14px', fontSize: '0.78rem', marginTop: '10px' }}>
        {label}
      </button>
    );
  }

  return (
    <div style={{ marginTop: '10px', padding: '12px', borderRadius: '8px', border: '1px solid #86efac', backgroundColor: '#f0fdf4' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
        <input type="date" aria-label="Appointment date" value={date} onChange={(e) => setDate(e.target.value)} className="form-input" style={{ padding: '7px 8px', fontSize: '0.82rem' }} />
        <select aria-label="Appointment time" value={time} onChange={(e) => setTime(e.target.value)} className="form-select" style={{ padding: '7px 8px', fontSize: '0.82rem' }}>
          <option value="">Select time</option>
          {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" onClick={() => void save()} disabled={saving} className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={() => setOpen(false)} disabled={saving} className="btn btn-outline" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>Cancel</button>
      </div>
    </div>
  );
}
