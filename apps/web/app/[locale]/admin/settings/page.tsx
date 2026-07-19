'use client';

import { useState, useEffect, useCallback } from 'react';
import { Save } from 'lucide-react';

type Config = {
  id: string;
  moqUnits: number;
  smallOrderThresholdUnits: number;
  smallOrderSurchargePaise: number;
};

export default function SettingsPage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [formValues, setFormValues] = useState({
    moqUnits: '',
    smallOrderThresholdUnits: '',
    smallOrderSurchargePaise: '',
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        const c = data.config;
        setConfig(c);
        setFormValues({
          moqUnits: String(c.moqUnits),
          smallOrderThresholdUnits: String(c.smallOrderThresholdUnits),
          smallOrderSurchargePaise: String(c.smallOrderSurchargePaise),
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]); // eslint-disable-line react-hooks/set-state-in-effect

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moqUnits: Number(formValues.moqUnits),
          smallOrderThresholdUnits: Number(formValues.smallOrderThresholdUnits),
          smallOrderSurchargePaise: Number(formValues.smallOrderSurchargePaise),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Site Settings</h1>
        <p className="text-sm text-muted-foreground">Configure business rules and order parameters</p>
      </div>

      <div className="bg-card rounded-lg border border-border p-6 max-w-lg space-y-5">
        <h2 className="text-lg font-semibold text-foreground">Business Rules</h2>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Minimum Order Quantity (units)
          </label>
          <input
            type="number"
            value={formValues.moqUnits}
            onChange={(e) => setFormValues((prev) => ({ ...prev, moqUnits: e.target.value }))}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Small Order Threshold (units)
          </label>
          <input
            type="number"
            value={formValues.smallOrderThresholdUnits}
            onChange={(e) => setFormValues((prev) => ({ ...prev, smallOrderThresholdUnits: e.target.value }))}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Small Order Surcharge (paise)
          </label>
          <input
            type="number"
            value={formValues.smallOrderSurchargePaise}
            onChange={(e) => setFormValues((prev) => ({ ...prev, smallOrderSurchargePaise: e.target.value }))}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-muted-foreground mt-1">₹{(Number(formValues.smallOrderSurchargePaise) / 100).toFixed(2)}</p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-green-700 text-white rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {config && (
            <span className="text-xs text-muted-foreground">Last updated: {new Date(config.id).toLocaleString()}</span>
          )}
        </div>
      </div>
    </div>
  );
}
