import React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { BVHC_DISCREPANCIES } from '../sim/scenarios';

type Props = {
  open: boolean;
  onClose: () => void;
};

export function BvhcNotesModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bvhc-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <h2 id="bvhc-modal-title" className="text-sm font-bold text-slate-900">
              Đối chiếu BVHC (06.09.26) &amp; Quy trình AHTHD25C
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto thin-scroll space-y-4 text-xs leading-relaxed">
          <p className="text-slate-600">
            Trong quá trình đọc bản vẽ hoàn công và quy trình vận hành đính kèm, hệ thống ghi nhận 4 điểm khác biệt / chưa thể hiện rõ cần anh xác nhận thêm để hoàn thiện sát thực tế nhất:
          </p>

          <div className="space-y-3">
            {BVHC_DISCREPANCIES.map((item, idx) => (
              <div key={item.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="font-semibold text-slate-900">
                  {idx + 1}. {item.title}
                </div>
                <div className="text-slate-700">
                  <strong className="text-slate-900">BVHC:</strong> {item.bvhc}
                </div>
                <div className="text-slate-700">
                  <strong className="text-slate-900">AHTHD25C:</strong> {item.sop}
                </div>
                <div className="text-sky-800 pt-0.5">
                  <strong>Đang mô phỏng:</strong> {item.applied}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
