'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from './button';

interface PromptDialogProps {
  open: boolean;
  title: string;
  label?: string;
  defaultValue?: string;
  type?: 'input' | 'textarea' | 'select';
  selectOptions?: { value: string; label: string }[];
  confirmLabel?: string;
  cancelLabel?: string;
  required?: boolean;
  validate?: (value: string) => string | null;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export function PromptDialog({
  open,
  title,
  label,
  defaultValue = '',
  type = 'input',
  selectOptions,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  required = false,
  validate,
  onConfirm,
  onCancel,
}: PromptDialogProps) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const handleConfirm = useCallback(() => {
    if (required && !value.trim()) {
      setError('This field is required');
      return;
    }
    if (validate) {
      const err = validate(value);
      if (err) {
        setError(err);
        return;
      }
    }
    onConfirm(value);
  }, [value, required, validate, onConfirm]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
      if (e.key === 'Enter' && type !== 'textarea') {
        e.preventDefault();
        handleConfirm();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onCancel, type, handleConfirm]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="prompt-title">
      <div className="fixed inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-card rounded-xl shadow-xl max-w-sm w-full mx-4 p-6 space-y-4">
        <h2 id="prompt-title" className="text-lg font-semibold text-foreground">{title}</h2>
        {label && <label className="block text-sm font-medium text-foreground">{label}</label>}
        {type === 'textarea' ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(null); }}
            rows={3}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
          />
        ) : type === 'select' && selectOptions ? (
          <select
            ref={inputRef as React.RefObject<HTMLSelectElement>}
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(null); }}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
          >
            <option value="">Select...</option>
            {selectOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(null); }}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
          />
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex gap-3 justify-end pt-2">
          <Button variant="ghost" size="sm" onClick={onCancel}>{cancelLabel}</Button>
          <Button size="sm" onClick={handleConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function usePrompt() {
  const [state, setState] = useState<{
    open: boolean;
    title: string;
    label?: string;
    defaultValue?: string;
    type?: 'input' | 'textarea' | 'select';
    selectOptions?: { value: string; label: string }[];
    confirmLabel?: string;
    required?: boolean;
    validate?: (value: string) => string | null;
    resolve?: (v: string | null) => void;
  }>({ open: false, title: '' });

  const [mountKey, setMountKey] = useState(0);

  const prompt = useCallback(
    (
      title: string,
      opts?: {
        label?: string;
        defaultValue?: string;
        type?: 'input' | 'textarea' | 'select';
        selectOptions?: { value: string; label: string }[];
        confirmLabel?: string;
        required?: boolean;
        validate?: (value: string) => string | null;
      },
    ) =>
      new Promise<string | null>((resolve) => {
        setMountKey((k) => k + 1);
        setState({ open: true, title, resolve, ...opts });
      }),
    [],
  );

  const handleClose = useCallback(
    (result: string | null) => {
      state.resolve?.(result);
      setState((s) => ({ ...s, open: false }));
    },
    [state],
  );

  const Prompt = useCallback(
    () => (
      <PromptDialog
        key={mountKey}
        open={state.open}
        title={state.title}
        label={state.label}
        defaultValue={state.defaultValue}
        type={state.type}
        selectOptions={state.selectOptions}
        confirmLabel={state.confirmLabel}
        required={state.required}
        validate={state.validate}
        onConfirm={(v) => handleClose(v)}
        onCancel={() => handleClose(null)}
      />
    ),
    [state, handleClose, mountKey],
  );

  return { prompt, Prompt };
}
