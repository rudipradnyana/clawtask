import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { 
  X, 
  Smartphone, 
  Share2, 
  PlusSquare, 
  Copy, 
  Check, 
  QrCode, 
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Bell
} from 'lucide-react';
import { haptics } from '../utils/haptics';

interface Props {
  onClose: () => void;
  appUrl: string;
}

export const InstallToPhoneModal: React.FC<Props> = ({ onClose, appUrl }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Fallback to current browser URL if appUrl is localhost
  const targetUrl = appUrl.startsWith('http') ? appUrl : window.location.href;

  useEffect(() => {
    QRCode.toDataURL(targetUrl, {
      width: 260,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('QR code error:', err));
  }, [targetUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(targetUrl);
    haptics.click();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Bawa Aplikasi ke HP (iPhone)
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Scan QR Langsung
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Cara pasang ClawTask di iPhone dalam 3 langkah mudah tanpa App Store
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Section 1: QR Code & Link */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-5 rounded-3xl bg-slate-950/70 border border-slate-800">
            {/* QR Code Container */}
            <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
              <div className="p-3 bg-white rounded-2xl shadow-xl border-4 border-emerald-500/30">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scan QR Code untuk buka di iPhone"
                    className="w-44 h-44 rounded-lg block"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center text-slate-400 text-xs">
                    Membuat QR Code...
                  </div>
                )}
              </div>
              <span className="mt-2 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" />
                Arahkan Kamera iPhone ke Sini
              </span>
            </div>

            {/* Link & Instructions */}
            <div className="md:col-span-7 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Buka di Safari iPhone Kamu
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Kamu tidak perlu install dari App Store! Cukup scan QR code di samping dengan kamera iPhone, atau salin link ini dan buka di browser <strong>Safari</strong>:
              </p>

              {/* URL bar */}
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                <code className="text-xs font-mono text-emerald-300 truncate block">
                  {targetUrl}
                </code>
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5 flex-shrink-0 transition active:scale-95"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Tersalin!' : 'Salin Link'}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 text-[11px] text-slate-400">
                💡 <strong>Catatan:</strong> Wajib gunakan browser <strong>Safari</strong> di iPhone agar fitur <em>"Add to Home Screen"</em> dan <em>Web Push Notifications</em> berfungsi maksimal.
              </div>
            </div>
          </div>

          {/* Section 2: Step by Step Visual Guide */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              3 Langkah Pasang Jadi Aplikasi di iPhone:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Step 1 */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/70 space-y-2">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  <span>Tekan Tombol Share</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Setelah web terbuka di Safari iPhone, tekan ikon <strong>Share</strong> (kotak dengan panah ke atas) di bilah bawah layar.
                </p>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/70 space-y-2">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <PlusSquare className="w-4 h-4 text-emerald-400" />
                  <span>Add to Home Screen</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Gulir ke bawah pada menu pop-up, lalu pilih menu <strong className="text-white">"Add to Home Screen"</strong> (Tambah ke Layar Utama).
                </p>
              </div>

              {/* Step 3 */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/70 space-y-2">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  3
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Selesai & Buka!</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ikon aplikasi <strong>ClawTask</strong> sekarang sudah ada di home screen iPhone kamu, lengkap dengan tampilan full-screen layaknya aplikasi App Store!
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Activating Lock Screen Notification */}
          <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Bell className="w-4 h-4" />
            </div>
            <div className="text-xs text-slate-300 leading-relaxed">
              <h4 className="font-semibold text-white">Setelah dibuka dari Home Screen:</h4>
              <p className="mt-0.5">
                Buka icon ClawTask di iPhone, lalu di menu <strong className="text-indigo-300">Lock Screen & Widget</strong>, tekan <strong className="text-white">"Izinkan Notifikasi"</strong>. Dengan begitu to-do list bisa memunculkan rentetan notifikasi di layar kunci iPhone kamu!
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Mendukung iPhone dengan iOS 15, 16, 17, 18+
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
