import React, { useState } from 'react';
import { SystemInfo } from '../types/todo';
import { 
  X, 
  Mic, 
  Send, 
  Sparkles, 
  Copy, 
  Check, 
  Volume2, 
  HelpCircle, 
  ArrowRight,
  Bot
} from 'lucide-react';
import { haptics } from '../utils/haptics';

interface Props {
  systemInfo: SystemInfo | null;
  onClose: () => void;
  onTodoAdded: () => void;
}

export const SiriIntegrationModal: React.FC<Props> = ({
  systemInfo,
  onClose,
  onTodoAdded
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [testCommand, setTestCommand] = useState('Ingatkan saya beli susu dan telur jam 5 sore prioritas tinggi');
  const [testResult, setTestResult] = useState<{ speech?: string; error?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const webhookUrl = systemInfo ? `${systemInfo.appUrl}/api/agent/command` : '/api/agent/command';

  const shortcutJsonExample = JSON.stringify(
    {
      command: 'Shortcut Input',
      source: 'siri'
    },
    null,
    2
  );

  const handleCopy = (text: string, type: 'url' | 'json') => {
    navigator.clipboard.writeText(text);
    haptics.click();
    if (type === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  // Run test command against backend
  const handleRunTest = async () => {
    if (!testCommand.trim()) return;
    setIsLoading(true);
    setTestResult(null);
    haptics.click();

    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          command: testCommand,
          source: 'siri'
        })
      });

      const data = await res.json();
      if (data.success) {
        setTestResult({ speech: data.speech });
        haptics.success();
        onTodoAdded();

        // Speak the reply if speech synthesis is supported
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(data.speech);
          utterance.lang = 'id-ID';
          window.speechSynthesis.speak(utterance);
        }
      } else {
        setTestResult({ error: data.error || 'Gagal memproses perintah.' });
      }
    } catch (err: any) {
      setTestResult({ error: err.message || 'Gagal tersambung ke server.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Web Speech API for voice testing
  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Browser ini belum mendukung Speech Recognition. Silakan ketik perintah secara manual.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;

    setIsListening(true);
    haptics.click();

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setTestCommand(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Integrasi Siri & Apple Shortcuts
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Voice Assistant
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Cara mengontrol ClawTask lewat suara Siri di iPhone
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

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Explanation Banner */}
          <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              Mengapa Siri defaultnya ke Apple Reminder? Dan bagaimana solusinya?
            </h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Di iOS, kata kunci <code className="text-amber-300 bg-black/40 px-1 py-0.5 rounded">"ingatkan saya"</code> sudah dipatenkan oleh Apple untuk membuka aplikasi Pengingat (Apple Reminders). 
              <br />
              <strong>Solusinya:</strong> Kita gunakan aplikasi resmi <strong>Pintasan (Apple Shortcuts)</strong> bawaan iPhone dengan nama pintasan <code className="text-emerald-300 bg-black/40 px-1 py-0.5 rounded">"Catat Tugas"</code> atau <code className="text-emerald-300 bg-black/40 px-1 py-0.5 rounded">"ClawTask"</code>!
              <br />
              Cukup ucapkan: <strong className="text-white">"Hey Siri, Catat Tugas: Beli kopi jam 3 sore"</strong> &rarr; Siri otomatis mengeksekusi webhook ke aplikasi ini!
            </p>
          </div>

          {/* Test Simulator */}
          <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-400" />
                Uji Coba Perintah Suara / Teks Siri
              </h4>
              <span className="text-[10px] text-slate-400">Natural Language Processor Aktif</span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={testCommand}
                  onChange={(e) => setTestCommand(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRunTest()}
                  placeholder="Contoh: Ingatkan saya meeting jam 2 siang prioritas urgent..."
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Gunakan Suara Mic"
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition ${
                    isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleRunTest}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium flex items-center gap-2 shadow-lg shadow-rose-600/25 transition disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Kirim</span>
              </button>
            </div>

            {testResult && (
              <div className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                testResult.error
                  ? 'bg-red-950/40 border-red-500/30 text-red-200'
                  : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
              }`}>
                <Volume2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-400" />
                <div>
                  <strong className="block text-white font-semibold">Respon Suara Siri:</strong>
                  <span>{testResult.speech || testResult.error}</span>
                </div>
              </div>
            )}
          </div>

          {/* 3 Step Tutorial on iPhone */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Langkah 3 Menit Membuat Pintasan di iPhone
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Step 1 */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-2">
                <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                  1
                </span>
                <h5 className="text-xs font-bold text-white">Buka Aplikasi Shortcuts</h5>
                <p className="text-xs text-slate-400">
                  Buka aplikasi <strong>Pintasan (Shortcuts)</strong> bawaan iPhone, tekan tanda <strong className="text-white">+</strong> (Buat Pintasan Baru), beri nama <strong>"Catat Tugas"</strong>.
                </p>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-2">
                <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <h5 className="text-xs font-bold text-white">Tambah Aksi URL</h5>
                <p className="text-xs text-slate-400">
                  Pilih aksi <strong>"Dapatkan Isi URL (Get Contents of URL)"</strong>. Ubah Method ke <strong>POST</strong> dan masukkan URL webhook di bawah.
                </p>
              </div>

              {/* Step 3 */}
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-2">
                <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <h5 className="text-xs font-bold text-white">Bicara ke Siri</h5>
                <p className="text-xs text-slate-400">
                  Ucapkan <em>"Hey Siri, Catat Tugas"</em>. Siri akan menanyakan tugas apa yang ingin dicatat, lalu otomatis tersimpan ke ClawTask!
                </p>
              </div>
            </div>
          </div>

          {/* Webhook Configuration Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Data Konfigurasi Webhook untuk Apple Shortcuts
            </h4>

            {/* URL */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">POST URL Endpoint:</span>
                <code className="text-xs font-mono text-rose-300 truncate block">
                  {webhookUrl}
                </code>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(webhookUrl, 'url')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 flex-shrink-0 transition"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? 'Tersalin' : 'Salin URL'}
              </button>
            </div>

            {/* JSON Payload */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Request Body (JSON):</span>
                <button
                  type="button"
                  onClick={() => handleCopy(shortcutJsonExample, 'json')}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                >
                  {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedJson ? 'Tersalin' : 'Salin JSON'}
                </button>
              </div>
              <pre className="text-xs font-mono text-slate-300 p-2.5 rounded bg-black/60 overflow-x-auto">
                {shortcutJsonExample}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Kompatibel dengan iOS 15, 16, 17, 18 & Siri Shortcuts
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
