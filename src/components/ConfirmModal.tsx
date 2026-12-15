import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DCE5DF] bg-white p-6 shadow-xl dark:border-[#243E32] dark:bg-[#11241C]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                destructive
                  ? 'bg-[#FCEAEA] text-[#A62121] dark:bg-[#3A1717] dark:text-[#F58B8B]'
                  : 'bg-[#FEF7E6] text-[#9A6700] dark:bg-[#33260B] dark:text-[#F5C55B]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#0E241B] dark:text-[#EEF3EF]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={cancelLabel}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B6358] hover:bg-[#F0F4F1] dark:text-[#9BB5A8] dark:hover:bg-[#193328]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#4B6358] dark:text-[#A9C0B4]">{body}</p>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-[#D4DFD7] bg-white px-4 py-2 text-sm font-semibold text-[#0E241B] transition-colors hover:bg-[#F3F6F4] dark:border-[#243E32] dark:bg-[#162D23] dark:text-[#EEF3EF] dark:hover:bg-[#1E3B2F]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors ${
              destructive
                ? 'bg-[#B92525] hover:bg-[#991B1B]'
                : 'bg-[#0B4F35] hover:bg-[#083D29]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
