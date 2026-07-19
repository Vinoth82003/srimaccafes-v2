'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type StaffDetail = {
  id: string;
  email: string;
  name: string;
  role: string;
  active: boolean;
};

const ROLES = ['SUPER_ADMIN', 'ORDER_MANAGER', 'LOGO_REVIEWER', 'CONTENT_MANAGER'] as const;
const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  ORDER_MANAGER: 'Order Manager',
  LOGO_REVIEWER: 'Logo Reviewer',
  CONTENT_MANAGER: 'Content Manager',
};

export default function StaffEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [staff, setStaff] = useState<StaffDetail | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [active, setActive] = useState(true);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/staff/${id}`);
      if (res.ok) {
        const data: StaffDetail = await res.json();
        setStaff(data);
        setName(data.name);
        setRole(data.role);
        setActive(data.active);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchStaff(); }, [fetchStaff]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleSave = async () => {
    setSaving(true);
    try {
      const body: Record<string, unknown> = { name, role, active };
      if (newPassword.length >= 8) body.password = newPassword;

      const res = await fetch(`/api/admin/staff/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) router.push('/admin/staff');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;
  if (!staff) return <div className="py-12 text-center text-muted-foreground">Staff member not found</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/staff" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to staff
      </Link>

      <div className="bg-card rounded-lg border border-border p-6 space-y-5 max-w-lg">
        <h2 className="text-lg font-semibold text-foreground">Edit Staff Member</h2>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Email</label>
          <input
            type="email"
            value={staff.email}
            disabled
            className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-muted text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Leave blank to keep current"
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-muted-foreground mt-1">Min 8 characters. Leave blank to keep current password.</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="rounded border-border text-green-600 focus:ring-ring"
          />
          <label className="text-sm text-foreground">Active</label>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <Link href="/admin/staff" className="px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground hover:bg-accent">
            Cancel
          </Link>
        </div>
      </div>
    </div>
  );
}
