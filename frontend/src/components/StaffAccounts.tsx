import { useCallback, useEffect, useState } from 'react';
import { Edit, Eye, EyeOff, PlusCircle, Trash2 } from 'lucide-react';
import { isAxiosError } from 'axios';
import { adminService } from '../services/adminService';

interface StaffUser {
  id: number;
  name: string;
  email: string;
  branch: string | null;
  role: string | null;
}

interface StaffAccountsProps {
  currentUserId: number;
  /** Changing this value reloads the list */
  refreshKey: number;
  onToast: (message: string) => void;
}

const ROLES = [
  { value: 'super-admin', label: 'Super Admin' },
  { value: 'branch-admin', label: 'Branch Admin' },
  { value: 'receptionist', label: 'Receptionist' },
];
const BRANCHES = [
  { value: 'all', label: 'All Branches' },
  { value: 'trivandrum', label: 'Trivandrum' },
  { value: 'bangalore', label: 'Bangalore' },
];

const labelOf = (options: typeof ROLES, value: string | null) =>
  options.find((o) => o.value === value)?.label ?? value ?? 'None';

const errorText = (err: unknown): string => {
  if (isAxiosError(err)) {
    const errors = err.response?.data?.errors as Record<string, string[]> | undefined;
    if (errors) return Object.values(errors).flat().join(' ');
    if (err.response?.data?.message) return err.response.data.message;
  }
  return 'Something went wrong. Please try again.';
};

export default function StaffAccounts({ currentUserId, refreshKey, onToast }: StaffAccountsProps) {
  const [users, setUsers] = useState<StaffUser[] | null>(null);
  const [editing, setEditing] = useState<StaffUser | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const load = useCallback(
    () =>
      adminService
        .getUsers()
        .then((data: StaffUser[]) => setUsers(data))
        .catch((err: unknown) => setError(errorText(err))),
    [],
  );

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const current = editing === 'new' ? null : editing;

  const openForm = (target: StaffUser | 'new' | null) => {
    setError(null);
    setShowPassword(false);
    setEditing(target);
  };

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);
    setError(null);
    try {
      await adminService.submitUser(current ? String(current.id) : null, payload);
      onToast(current ? 'Staff account updated!' : 'Staff account created!');
      setEditing(null);
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (staff: StaffUser) => {
    if (!confirm(`Delete the staff account for ${staff.name}?`)) return;
    setError(null);
    try {
      await adminService.deleteUser(staff.id);
      onToast('Staff account deleted');
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const errorBox = error && (
    <p role="alert" style={{ padding: '10px 14px', background: '#fee2e2', color: '#b91c1c', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '16px' }}>{error}</p>
  );

  if (editing) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
            {current ? `Edit Staff Account: ${current.name}` : 'Add Staff Account'}
          </h4>
          <button type="button" onClick={() => openForm(null)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
        </div>
        {errorBox}
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="form-label" htmlFor="staff-name">Full Name</label>
            <input id="staff-name" type="text" name="name" defaultValue={current?.name ?? ''} required maxLength={255} className="form-input" />
          </div>
          <div>
            <label className="form-label" htmlFor="staff-email">Email Address</label>
            <input id="staff-email" type="email" name="email" defaultValue={current?.email ?? ''} required maxLength={255} autoComplete="off" className="form-input" />
          </div>
          <div>
            <label className="form-label" htmlFor="staff-password">{current ? 'New Password (leave blank to keep the current one)' : 'Password'}</label>
            <div style={{ position: 'relative' }}>
              <input id="staff-password" type={showPassword ? 'text' : 'password'} name="password" required={!current} minLength={10} autoComplete="new-password" className="form-input" style={{ paddingRight: '48px' }} placeholder="At least 10 characters, with letters and numbers" />
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                style={{ position: 'absolute', top: 0, right: 0, height: '100%', padding: '0 14px', display: 'flex', alignItems: 'center', background: 'none', border: 'none', color: '#536B4C', cursor: 'pointer' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="staff-branch">Assigned Branch</label>
            <select id="staff-branch" name="branch" defaultValue={current ? current.branch || 'all' : 'trivandrum'} className="form-select">
              {BRANCHES.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="staff-role">Role</label>
            <select id="staff-role" name="role" defaultValue={current?.role ?? 'receptionist'} className="form-select">
              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <button type="submit" disabled={saving} className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
            {saving ? 'Saving...' : 'Save Staff Account'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Staff Accounts</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Manage who can log in, their branch and their role</p>
        </div>
        <button type="button" onClick={() => openForm('new')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PlusCircle size={16} /> Add Staff
        </button>
      </div>
      {errorBox}
      {!users ? (
        !error && <p>Loading staff accounts...</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
              {['Name', 'Email', 'Branch', 'Role'].map((h) => <th key={h} style={{ padding: '12px' }}>{h}</th>)}
              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((staff) => (
              <tr key={staff.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>{staff.name}</td>
                <td style={{ padding: '12px' }}>{staff.email}</td>
                <td style={{ padding: '12px' }}>{labelOf(BRANCHES, staff.branch || 'all')}</td>
                <td style={{ padding: '12px' }}>{labelOf(ROLES, staff.role)}</td>
                <td style={{ padding: '12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button type="button" aria-label={`Edit ${staff.name}`} onClick={() => openForm(staff)} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer', marginRight: '8px' }}><Edit size={16} /></button>
                  {staff.id !== currentUserId && (
                    <button type="button" aria-label={`Delete ${staff.name}`} onClick={() => remove(staff)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
