import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, X } from 'lucide-react';
import type { AidItem } from '../types/aid';
import { VOLUMES } from '../types/aid';
import { MathText } from './MathText';

interface QrModalProps {
  aid: AidItem;
  url: string;
  onClose: () => void;
}

export function QrModal({ aid, url, onClose }: QrModalProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const volumeMeta = VOLUMES.find((v) => v.id === aid.volume);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-indigo-600">
              {volumeMeta?.label} · {aid.unit}
            </p>
            <h3 className="text-base font-bold text-slate-900 mt-0.5"><MathText text={aid.title} /></h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="關閉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center">
          <div className="p-3 bg-white rounded-2xl border-2 border-slate-100 shadow-inner">
            {dataUrl ? (
              <img
                src={dataUrl}
                alt={`${aid.title} QR Code`}
                className="w-64 h-64 block"
              />
            ) : (
              <div className="w-64 h-64 flex items-center justify-center text-slate-400 text-sm">
                產生 QR Code 中...
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-4 text-center">
            課堂投影時，學生用手機相機掃描即可直接進入本教具
          </p>

          <div className="w-full mt-4 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1.5 pl-3">
            <span className="text-xs text-slate-600 truncate flex-1 font-mono">{url}</span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? '已複製' : '複製連結'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
