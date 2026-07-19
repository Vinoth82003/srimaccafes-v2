'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, UserCheck, UserX, Edit2 } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { usePrompt } from '@/components/ui/prompt-dialog';

type StaffMember = {
  id: string;
  email: string;
  name: string;
  role: string;
  active: boolean;
  createdAt: string;
};

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  ORDER_MANAGER: 'Order Manager',
  LOGO_REVIEWER: 'Logo Reviewer',
  CONTENT_MANAGER: 'Content Manager',
};

const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'ORDER_MANAGER', label: 'Order Manager' },
  { value: 'LOGO_REVIEWER', label: 'Logo Reviewer' },
  { value: 'CONTENT_MANAGER', label: 'Content Manager' },
];

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-700',
  ORDER_MANAGER: 'bg-blue-100 text-blue-700',
  LOGO_REVIEWER: 'bg-amber-100 text-amber-700',
  CONTENT_MANAGER: 'bg-teal-100 text-teal-700',
};

export default function StaffPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { prompt, Prompt } = usePrompt();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/staff');
      if (res.ok) {
        const data = await res.json();
        setStaff(data.staff);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStaff(); }, [fetchStaff]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleCreate = async () => {
    const name = await prompt('Staff member name:', { required: true });
    if (name === null) return;
    const email = await prompt('Email:', { required: true });
    if (email === null) return;
    const password = await prompt('Password (min 8 chars):', {
      required: true,
      validate: (v) => (v.length < 8 ? 'Password must be at least 8 characters' : null),
    });
    if (password === null) return;
    const role = await prompt('Role:', {
      type: 'select',
      selectOptions: ROLE_OPTIONS,
      required: true,
      validate: (v) => (!['SUPER_ADMIN', 'ORDER_MANAGER', 'LOGO_REVIEWER', 'CONTENT_MANAGER'].includes(v) ? 'Invalid role' : null),
    });
    if (role === null) return;

    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    });
    if (res.ok) {
      toast('Staff member created', 'success');
    } else {
      toast('Failed to create staff member', 'error');
    }
    fetchStaff();
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    await fetch(`/api/admin/staff/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !currentActive }),
    });
    fetchStaff();
  };

  return (
    <div className="space-y-6">
      <Prompt />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Staff Management</h1>
          <p className="text-sm text-muted-foreground">Manage admin panel users and their roles</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800"
        >
          <Plus className="h-4 w-4" /> Add Staff
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Staff Member</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Created</th>
              <th className="px-4 py-3 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">Loading...</td></tr>
            ) : staff.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">No staff members</td></tr>
            ) : staff.map((s) => (
              <tr key={s.id} className="hover:bg-accent">
                <td className="px-4 py-3">
                  <div className="font-medium text-foreground">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.email}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[s.role] || 'bg-muted text-muted-foreground'}`}>
                    {ROLE_LABELS[s.role] || s.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                    s.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                  }`}>
                    {s.active ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                    {s.active ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(s.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => router.push(`/admin/staff/${s.id}`)}
                      className="px-2 py-1 text-xs text-muted-foreground hover:bg-muted rounded"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleToggleActive(s.id, s.active)}
                      className={`px-2 py-1 text-xs rounded ${
                        s.active ? 'text-red-600 hover:bg-red-50' : 'text-green-700 hover:bg-green-50'
                      }`}
                    >
                      {s.active ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
