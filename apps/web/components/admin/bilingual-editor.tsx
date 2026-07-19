'use client';

import { useState } from 'react';

interface BilingualEditorProps {
  label: string;
  value: { en: string; ta: string };
  onChange: (value: { en: string; ta: string }) => void;
  textarea?: boolean;
  rows?: number;
  required?: boolean;
}

export function BilingualEditor({
  label,
  value,
  onChange,
  textarea = false,
  rows = 3,
  required = false,
}: BilingualEditorProps) {
  const [activeTab, setActiveTab] = useState<'en' | 'ta'>('en');

  const handleChange = (text: string) => {
    onChange({ ...value, [activeTab]: text });
  };

  const InputComponent = textarea ? 'textarea' : 'input';

  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="border border-border rounded-lg overflow-hidden">
        <div className="flex border-b border-border bg-muted">
          <button
            type="button"
            onClick={() => setActiveTab('en')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'en'
                ? 'bg-card text-primary border-b-2 border-brand-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ta')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'ta'
                ? 'bg-card text-primary border-b-2 border-brand-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            தமிழ்
          </button>
        </div>
        <InputComponent
          value={value[activeTab]}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => handleChange(e.target.value)}
          rows={textarea ? rows : undefined}
          className="w-full px-3 py-2 text-sm focus:outline-none"
          placeholder={activeTab === 'en' ? 'Enter in English...' : 'தமிழில் உள்ளிடவும்...'}
        />
      </div>
    </div>
  );
}
