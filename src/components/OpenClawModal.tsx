import React, { useState } from 'react';
import { SystemInfo } from '../types/todo';
import { 
  X, 
  Bot, 
  Terminal, 
  Code2, 
  Copy, 
  Check, 
  Play, 
  Key, 
  Sparkles,
  Zap,
  Globe
} from 'lucide-react';
import { haptics } from '../utils/haptics';

interface Props {
  systemInfo: SystemInfo | null;
  onClose: () => void;
  onTodoAdded: () => void;
}

export const OpenClawModal: React.FC<Props> = ({
  systemInfo,
  onClose,
  onTodoAdded
}) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'curl' | 'schema' | 'simulator'>('quick');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);
  
  // Simulator state
  const [simPrompt, setSimPrompt] = useState('OpenClaw, tolong tambahkan to-do: Beli tiket pesawat liburan akhir tahun, prioritas tinggi');
  const [simResponse, setSimResponse] = useState<string | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const baseUrl = systemInfo?.appUrl || 'https://my-clawtask-app.run.app';
  const apiKey = systemInfo?.apiKey || 'claw-secret-key-demo';

  const curlExample = `curl -X POST "${baseUrl}/api/todos" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${apiKey}" \\
  -d '{
    "title": "Analisis laporan keuangan Q3",
    "priority": "high",
    "category": "Work",
    "notes": "Dibuat otomatis oleh AI Agent OpenClaw",
    "source": "openclaw"
  }'`;

  const openclawToolSchema = {
    name: "clawtask_add_todo",
    description: "Tambahkan tugas / todo baru ke daftar to-do list ClawTask milik pengguna",
    parameters: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Judul kegiatan atau tugas yang harus diselesaikan"
        },
        priority: {
          type: "string",
          enum: ["low", "medium", "high", "urgent"],
          description: "Tingkat prioritas tugas"
        },
        category: {
          type: "string",
          description: "Kategori tugas, misalnya: Work, Personal, Shopping, Finance"
        },
        dueDate: {
          type: "string",
          description: "Tanggal tenggat waktu dalam format YYYY-MM-DD (opsional)"
        },
        notes: {
          type: "string",
          description: "Catatan tambahan atau konteks detail tugas"
        }
      },
      required: ["title"]
    }
  };

  const handleCopy = (text: string, type: 'key' | 'curl' | 'schema') => {
    navigator.clipboard.writeText(text);
    haptics.click();
    if (type === 'key') {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } else if (type === 'curl') {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    } else {
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 2000);
    }
  };

  const handleSimulateOpenClaw = async () => {
    if (!simPrompt.trim()) return;
    setSimLoading(true);
    setSimResponse(null);
    haptics.click();

    try {
      const res = await fetch(`${baseUrl}/api/agent/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey
        },
        body: JSON.stringify({
          command: simPrompt,
          source: 'openclaw'
        })
      });

      const data = await res.json();
      if (data.success) {
        setSimResponse(
          `🤖 [OpenClaw Response]:\n"Task berhasil dibuat via Tool Call: ${data.todo?.title} [${data.todo?.priority.toUpperCase()} - ${data.todo?.category}]. ID: ${data.todo?.id}"`
        );
        haptics.success();
        onTodoAdded();
      } else {
        setSimResponse(`Error: ${data.error || 'Gagal memproses'}`);
      }
    } catch (err: any) {
      setSimResponse(`Error: ${err.message}`);
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Integrasi AI Agent (OpenClaw)
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Autonomous Agent
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Hubungkan bot OpenClaw, n8n, atau AI Agent eksternal ke To-Do List kamu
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

        {/* Tab Bar */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('quick')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'quick'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            Panduan OpenClaw
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'simulator'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Play className="w-4 h-4" />
            Simulator Agent
          </button>
          <button
            onClick={() => setActiveTab('curl')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'curl'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            cURL Request
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'schema'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-4 h-4" />
            JSON Tool Schema
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === 'quick' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Bagaimana AI Agent OpenClaw Mengontrol To-Do List Kamu?
                </h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  OpenClaw adalah agent AI yang memiliki kemampuan memanggil tool eksternal (Function Calling / Tool Use).
                  Dengan memberikan endpoint API ClawTask dan API Key ini, OpenClaw dapat:
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                  <li>Menambahkan to-do otomatis saat kamu chatting atau mengirim voice note ke bot OpenClaw.</li>
                  <li>Membaca daftar to-do yang tertunda untuk merangkum agenda harianmu.</li>
                  <li>Menandai to-do selesai secara otonom saat tugas selesai dikerjakan oleh agent!</li>
                </ul>
              </div>

              {/* API Credentials */}
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Kredensial API ClawTask Kamu
                </h4>

                {/* Base URL */}
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                    Base Webhook URL:
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-mono text-cyan-300 truncate">
                      {baseUrl}/api/todos
                    </code>
                    <button
                      onClick={() => handleCopy(`${baseUrl}/api/todos`, 'curl')}
                      className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs hover:text-white"
                    >
                      Salin
                    </button>
                  </div>
                </div>

                {/* API Key */}
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                    Secret API Key:
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-mono text-emerald-400 truncate">
                      {apiKey}
                    </code>
                    <button
                      onClick={() => handleCopy(apiKey, 'key')}
                      className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs hover:text-white flex items-center gap-1"
                    >
                      {copiedKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedKey ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'simulator' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  Tes Komunikasi AI Agent OpenClaw Secara Langsung
                </h4>
                <p className="text-xs text-slate-400">
                  Simulasikan prompt yang dikirim oleh OpenClaw atau user ke agent:
                </p>

                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={simPrompt}
                    onChange={(e) => setSimPrompt(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    placeholder="Ketik instruksi untuk agent..."
                  />

                  <button
                    onClick={handleSimulateOpenClaw}
                    disabled={simLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/25 transition disabled:opacity-50"
                  >
                    {simLoading ? (
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    Jalankan Simulasi OpenClaw Tool Execution
                  </button>
                </div>

                {simResponse && (
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-cyan-500/40 text-xs text-cyan-200 whitespace-pre-wrap font-mono">
                    {simResponse}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'curl' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Contoh Request HTTP cURL
                </h4>
                <button
                  onClick={() => handleCopy(curlExample, 'curl')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCurl ? 'Tersalin' : 'Salin cURL'}
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-black/80 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
                {curlExample}
              </pre>
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  OpenClaw / OpenAI Function Calling Schema
                </h4>
                <button
                  onClick={() => handleCopy(JSON.stringify(openclawToolSchema, null, 2), 'schema')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  {copiedSchema ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSchema ? 'Tersalin' : 'Salin Schema'}
                </button>
              </div>
              <pre className="p-4 rounded-2xl bg-black/80 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto max-h-72 leading-relaxed">
                {JSON.stringify(openclawToolSchema, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Support OpenClaw, AutoGen, CrewAI, LangChain, n8n, & Make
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
