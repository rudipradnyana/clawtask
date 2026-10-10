import React, { useState } from 'react';
import { PriorityLevel } from '../types/todo';
import { 
  X, 
  Plus, 
  Calendar, 
  Clock, 
  Tag, 
  FileText, 
  AlertCircle, 
  Mic, 
  Sparkles 
} from 'lucide-react';
import { haptics } from '../utils/haptics';

interface Props {
  onClose: () => void;
  onAdd: (todoData: {
    title: string;
    priority: PriorityLevel;
    category: string;
    dueDate?: string;
    dueTime?: string;
    notes?: string;
    source: 'web' | 'siri' | 'openclaw' | 'api';
  }) => Promise<void>;
}

export const AddTodoModal: React.FC<Props> = ({ onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [category, setCategory] = useState('Personal');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState<'web' | 'siri' | 'openclaw' | 'api'>('web');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const categories = ['Personal', 'Work', 'Shopping', 'Ideas', 'Finance', 'Urgent'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    haptics.click();

    try {
      await onAdd({
        title: title.trim(),
        priority,
        category,
        dueDate: dueDate || undefined,
        dueTime: dueTime || undefined,
        notes: notes.trim() || undefined,
        source
      });
      haptics.success();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Browser belum mendukung Web Speech API.');
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = 'id-ID';
    rec.interimResults = false;

    setIsListening(true);
    haptics.click();

    rec.onresult = (evt: any) => {
      const speech = evt.results[0][0].transcript;
      setTitle(speech);
      setIsListening(false);
    };

    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);

    rec.start();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">Tambah Tugas Baru</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title Input + Voice Button */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Judul Tugas / Aktivitas <span className="text-rose-400">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Apa yang perlu diingatkan atau dikerjakan?"
                className="w-full pl-4 pr-11 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleVoiceInput}
                title="Bicara untuk mendikte tugas"
                className={`absolute right-2.5 p-1.5 rounded-lg transition ${
                  isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Priority Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
              Tingkat Prioritas
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['low', 'medium', 'high', 'urgent'] as PriorityLevel[]).map((p) => {
                const isSelected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setPriority(p);
                      haptics.click();
                    }}
                    className={`py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                      isSelected
                        ? p === 'urgent'
                          ? 'bg-rose-500 text-white ring-2 ring-rose-400/50'
                          : p === 'high'
                          ? 'bg-amber-500 text-white ring-2 ring-amber-400/50'
                          : p === 'medium'
                          ? 'bg-indigo-600 text-white ring-2 ring-indigo-400/50'
                          : 'bg-emerald-600 text-white ring-2 ring-emerald-400/50'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-750'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              Kategori
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    haptics.click();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    category === cat
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Tanggal
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Waktu (Opsional)
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              Catatan Tambahan
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detail instruksi atau tautan..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Source simulation tag */}
          <div className="pt-1 flex items-center justify-between text-xs text-slate-400">
            <span>Label Sumber:</span>
            <div className="flex gap-1.5">
              {(['web', 'siri', 'openclaw', 'api'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSource(s)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                    source === s
                      ? 'bg-slate-700 text-white font-bold'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
