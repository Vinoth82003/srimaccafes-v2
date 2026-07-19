'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from './button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="fixed inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-card rounded-xl shadow-xl max-w-sm w-full mx-4 p-6 space-y-4">
        <h2 id="confirm-title" className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="flex gap-3 justify-end pt-2">
          <Button ref={cancelRef} variant="ghost" size="sm" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={variant} size="sm" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function useConfirm() {
  const [state, setState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    variant?: 'danger' | 'primary';
    resolve?: (v: boolean) => void;
  }>({ open: false, title: '', message: '' });

  const confirm = useCallback(
    (title: string, message: string, opts?: { confirmLabel?: string; variant?: 'danger' | 'primary' }) =>
      new Promise<boolean>((resolve) => {
        setState({ open: true, title, message, resolve, ...opts });
      }),
    [],
  );

  const handleClose = useCallback((result: boolean) => {
    state.resolve?.(result);
    setState((s) => ({ ...s, open: false }));
  }, [state]);

  const Confirm = useCallback(
    () => (
      <ConfirmDialog
        open={state.open}
        title={state.title}
        message={state.message}
        confirmLabel={state.confirmLabel}
        variant={state.variant}
        onConfirm={() => handleClose(true)}
        onCancel={() => handleClose(false)}
      />
    ),
    [state, handleClose],
  );

  return { confirm, Confirm };
}
