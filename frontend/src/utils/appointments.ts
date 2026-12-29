/** Half-hour slots from 08:00 AM to 07:30 PM */
export const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => {
  const hour = 8 + Math.floor(i / 2);
  return `${String(hour % 12 || 12).padStart(2, '0')}:${i % 2 ? '30' : '00'} ${hour < 12 ? 'AM' : 'PM'}`;
});

/** e.g. "Wed, 30 Dec, 2026, 05:30 PM" */
export const formatSlot = (date: string, time?: string | null) => {
  const day = new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  return time ? `${day}, ${time}` : day;
};

/** Shown for appointments given before the staff name was saved */
export const NOT_RECORDED = 'Not recorded';

/** When staff gave the appointment, e.g. "29 Dec, 02:15 pm" */
export const formatGivenAt = (timestamp: string) =>
  new Date(timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
