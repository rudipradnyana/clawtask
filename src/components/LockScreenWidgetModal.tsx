import React, { useState } from 'react';
import { TodoItem, SystemInfo } from '../types/todo';
import { 
  X, 
  Smartphone, 
  Bell, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Flame, 
  ExternalLink, 
  Copy, 
  Check, 
  Sparkles,
  Info
} from 'lucide-react';
import { haptics } from '../utils/haptics';

interface Props {
  todos: TodoItem[];
  systemInfo: SystemInfo | null;
  onClose: () => void;
  onToggleTodo: (id: string, completed: boolean) => void;
}

export const LockScreenWidgetModal: React.FC<Props> = ({
  todos,
  systemInfo,
  onClose,
  onToggleTodo
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'notification' | 'widget' | 'calendar'>('preview');
  const [notificationStatus, setNotificationStatus] = useState<string>('');
  const [copiedFeed, setCopiedFeed] = useState(false);

  const pendingTodos = todos.filter(t => !t.completed);
  const currentTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const currentDate = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

  // Native Web Push Notification Test
  const handleTriggerWebPush = async () => {
    haptics.click();
    if (!('Notification' in window)) {
      setNotificationStatus('Browser tidak mendukung Web Notifications.');
      return;
    }

    let permission = Notification.permission;
    if (permission !== 'granted') {
      permission = await Notification.requestPermission();
    }

    if (permission === 'granted') {
      // Trigger notifications for top 3 pending tasks
      const tasksToNotify = pendingTodos.slice(0, 3);
      if (tasksToNotify.length === 0) {
        new Notification('ClawTask • Lock Screen', {
          body: '🎉 Semua tugas selesai! Tidak ada to-do yang tertunda.',
          icon: '/apple-touch-icon.png',
          badge: '/apple-touch-icon.png',
        });
      } else {
        tasksToNotify.forEach((task, idx) => {
          setTimeout(() => {
            new Notification(`ClawTask • [${task.priority.toUpperCase()}]`, {
              body: `${task.title} (${task.category})`,
              icon: '/apple-touch-icon.png',
              badge: '/apple-touch-icon.png',
              tag: `clawtask-${task.id}`,
            });
          }, idx * 400);
        });
      }
      setNotificationStatus(`Berhasil mengirim ${tasksToNotify.length || 1} notifikasi ke Lock Screen iPhone kamu!`);
      haptics.success();
    } else {
      setNotificationStatus('Izin notifikasi ditolak. Mohon aktifkan izin notifikasi di Safari Settings.');
    }
  };

  const copyCalendarUrl = () => {
    if (!systemInfo) return;
    const icsUrl = `${systemInfo.appUrl}/api/calendar.ics`;
    navigator.clipboard.writeText(icsUrl);
    setCopiedFeed(true);
    haptics.click();
    setTimeout(() => setCopiedFeed(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                iOS Lock Screen & Rentetan Notifikasi
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Solusi Nyata
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Cara mewujudkan to-do list muncul di Layar Kunci iPhone secara praktis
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('preview')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'preview'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Simulasi Lock Screen iOS
          </button>
          <button
            onClick={() => setActiveTab('notification')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'notification'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-4 h-4" />
            Opsi 1: Rentetan Notifikasi
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'calendar'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Opsi 2: Widget Kalender Asli
          </button>
          <button
            onClick={() => setActiveTab('widget')}
            className={`pb-3 px-3 text-sm font-medium transition border-b-2 flex items-center gap-2 ${
              activeTab === 'widget'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Penjelasan Teknis & Web-Base
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {activeTab === 'preview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* iPhone Lock Screen Simulator */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-[320px] sm:w-[340px] h-[640px] rounded-[48px] p-3 bg-gradient-to-b from-slate-900 to-black border-4 border-slate-700 shadow-2xl relative overflow-hidden select-none">
                  {/* Dynamic Island / Notch */}
                  <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-20 flex items-center justify-between px-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-950/60" />
                  </div>

                  {/* Wallpaper Background */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950 via-slate-900 to-violet-950 opacity-90" />
                  
                  {/* Lock Screen UI Layer */}
                  <div className="relative z-10 h-full flex flex-col justify-between pt-12 pb-6 px-3">
                    {/* Top Widgets & Clock */}
                    <div className="text-center space-y-1">
                      {/* Inline Widget */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-medium text-slate-300 border border-white/10">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>ClawTask: {pendingTodos.length} tugas tersisa</span>
                      </div>

                      {/* Apple Big Clock */}
                      <div className="text-6xl font-light tracking-tight text-white/95 font-sans drop-shadow-md">
                        {currentTime}
                      </div>
                      <div className="text-xs font-medium text-white/75 drop-shadow">
                        {currentDate}
                      </div>

                      {/* Rectangular Widget */}
                      <div className="mt-2 mx-auto w-full max-w-[280px] p-2.5 rounded-2xl bg-black/35 backdrop-blur-xl border border-white/15 text-left">
                        <div className="flex items-center justify-between text-[10px] text-white/60 mb-1 font-semibold uppercase tracking-wider">
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-indigo-400" />
                            Next Priorities
                          </span>
                          <span>{pendingTodos.length} aktif</span>
                        </div>
                        <div className="space-y-1">
                          {pendingTodos.slice(0, 2).map((t) => (
                            <div key={t.id} className="flex items-center gap-2 text-[11px] text-white/90 truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                              <span className="truncate">{t.title}</span>
                            </div>
                          ))}
                          {pendingTodos.length === 0 && (
                            <div className="text-[11px] text-emerald-400">Semua tugas beres ✨</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Rentetan Notifikasi (Notification Stack) */}
                    <div className="space-y-2 mt-4 max-h-[300px] overflow-y-auto no-scrollbar">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-bold tracking-wider uppercase text-white/60">
                          Rentetan Notifikasi
                        </span>
                        <span className="text-[10px] text-white/40">Pusat Pemberitahuan</span>
                      </div>

                      {pendingTodos.slice(0, 3).map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-2xl bg-white/10 backdrop-blur-2xl border border-white/20 text-white shadow-lg transition transform active:scale-95 hover:bg-white/15"
                          style={{
                            animationDelay: `${idx * 100}ms`
                          }}
                        >
                          <div className="flex items-center justify-between text-[10px] text-white/70 mb-1">
                            <div className="flex items-center gap-1.5">
                              <div className="w-3.5 h-3.5 rounded-md bg-indigo-500 flex items-center justify-center text-[8px] font-black text-white">
                                C
                              </div>
                              <span className="font-semibold text-white/90">ClawTask</span>
                              <span>• {item.source}</span>
                            </div>
                            <span>baru saja</span>
                          </div>
                          
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">
                                {item.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 text-[10px] text-white/70">
                                <span className={`px-1.5 py-0.2 rounded font-medium ${
                                  item.priority === 'urgent' ? 'bg-red-500/40 text-red-200' :
                                  item.priority === 'high' ? 'bg-amber-500/40 text-amber-200' :
                                  'bg-blue-500/40 text-blue-200'
                                }`}>
                                  {item.priority}
                                </span>
                                <span>{item.category}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => onToggleTodo(item.id, true)}
                              title="Tandai Selesai"
                              className="p-1.5 rounded-full bg-white/20 hover:bg-emerald-500/80 transition flex-shrink-0"
                            >
                              <Check className="w-3.5 h-3.5 text-white" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {pendingTodos.length === 0 && (
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center text-xs text-slate-400">
                          Tidak ada notifikasi aktif.
                        </div>
                      )}
                    </div>

                    {/* Bottom Flashlight & Camera */}
                    <div className="flex items-center justify-between px-4 pt-2">
                      <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/80 border border-white/10">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div className="w-32 h-1 bg-white/60 rounded-full mx-auto" />
                      <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/80 border border-white/10">
                        <Bell className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action & Explanation Column */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    Bisa terwujud! Ini rahasia implementasinya:
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    Di iOS, aplikasi web biasa tidak bisa langsung pasang widget Swift asli tanpa trik khusus Apple. Namun keinginanmu untuk <strong className="text-white">menampilkan rentetan to-do list di Lock Screen</strong> bisa dicapai 100% dengan 2 metode resmi Apple:
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">1</span>
                      <span><strong className="text-white">Web Push Lock Screen:</strong> Tambahkan web ini ke Home Screen iPhone (PWA). Web Push akan muncul beruntun sebagai tumpukan notifikasi di Lock Screen!</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">2</span>
                      <span><strong className="text-white">Widget Kalender Asli iOS:</strong> iOS Lock Screen memiliki widget Kalender/Pengingat bawaan. Cukup berlangganan feed webcal ClawTask kami!</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">3</span>
                      <span><strong className="text-white">Apple Shortcuts Automation:</strong> Siri Shortcut bisa diatur jalan otomatis tiap pagi untuk memunculkan ringkasan tugas di Lock Screen!</span>
                    </li>
                  </ul>
                </div>

                {/* Instant Push Tester */}
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-400" />
                    Coba Kirim Notifikasi Nyata ke Layar Kuncimu
                  </h4>
                  <p className="text-xs text-slate-400">
                    Jika kamu membuka ini di iPhone/Safari (setelah di-Add to Home Screen) atau di komputer, tombol ini akan langsung mengirim notifikasi sistem per tugas.
                  </p>
                  <button
                    onClick={handleTriggerWebPush}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition active:scale-[0.98]"
                  >
                    <Bell className="w-4 h-4" />
                    Kirim Rentetan Notifikasi Sekarang ({pendingTodos.length} Tugas)
                  </button>

                  {notificationStatus && (
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-indigo-300">
                      {notificationStatus}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notification' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Bell className="w-5 h-5 text-indigo-400" />
                  Langkah Mengaktifkan Rentetan Notifikasi di iOS Lock Screen
                </h3>
                <p className="text-sm text-slate-300 mt-2">
                  Mulai dari iOS 16.4+, Apple mengizinkan Web App (PWA) untuk mengirim push notification langsung ke Pusat Pemberitahuan / Layar Kunci iPhone.
                </p>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm mb-2">
                      1
                    </div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Simpan ke Home Screen</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Buka web ini di Safari iPhone &rarr; Tekan tombol <strong>Share</strong> (kotak panah atas) &rarr; Pilih <strong>"Add to Home Screen"</strong>.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm mb-2">
                      2
                    </div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Buka dari Home Screen</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Buka icon ClawTask yang sudah ada di layar iPhone. Tekan tombol <strong>"Izinkan Notifikasi"</strong> saat diminta.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm mb-2">
                      3
                    </div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Muncul di Lock Screen</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Setiap kali tugas baru dibuat via Siri atau OpenClaw, atau saat kamu tekan broadcast, daftar tugas berbaris di Lock Screen!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-400" />
                  Opsi Widget Bawaan: Langganan Kalender Lock Screen (.ics)
                </h3>
                <p className="text-sm text-slate-300">
                  Ingin widget Apple bawaan yang ada di bawah jam Lock Screen menampilkan to-do ini? ClawTask sudah menyediakan feed iCalendar otomatis!
                </p>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">URL Feed iCalendar:</span>
                    <p className="text-xs font-mono text-indigo-300 truncate">
                      {systemInfo ? `${systemInfo.appUrl}/api/calendar.ics` : '/api/calendar.ics'}
                    </p>
                  </div>
                  <button
                    onClick={copyCalendarUrl}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 flex-shrink-0 transition"
                  >
                    {copiedFeed ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedFeed ? 'Tersalin!' : 'Salin URL'}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 text-xs text-slate-300 space-y-2">
                  <p className="font-semibold text-white">Cara pasang di iPhone:</p>
                  <ol className="list-decimal pl-4 space-y-1 text-slate-400">
                    <li>Buka menu <strong>Settings (Pengaturan)</strong> di iPhone.</li>
                    <li>Pilih <strong>Calendar (Kalender)</strong> &rarr; <strong>Accounts (Akun)</strong> &rarr; <strong>Add Account</strong>.</li>
                    <li>Pilih <strong>Other (Lainnya)</strong> &rarr; <strong>Add Subscribed Calendar (Tambah Kalender Berlangganan)</strong>.</li>
                    <li>Paste URL di atas.</li>
                    <li>Di Layar Kunci iPhone, tahan layar (Customize) lalu tambahkan widget <strong>Calendar</strong>!</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'widget' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Info className="w-5 h-5 text-indigo-400" />
                  "Jadinya ini Web Base Application atau Apa?"
                </h3>
                <div className="text-sm text-slate-300 leading-relaxed space-y-3">
                  <p>
                    Jawaban singkat: <strong className="text-emerald-400">Ini adalah Full-Stack Web Application (PWA) dengan Backend Cloud REST API & Webhook.</strong>
                  </p>
                  <p>
                    Pertanyaanmu sangat tepat! Kenapa arsitektur Web-Base + Cloud API ini justru <strong>JAUH LEBIH BAGUS</strong> daripada membuat aplikasi iOS Native murni biasa?
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                      <h4 className="text-xs font-bold text-indigo-400 uppercase">1. AI Agent OpenClaw Membutuhkan Cloud API</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        AI Agent seperti OpenClaw biasanya berjalan di server, docker, atau komputer kamu. Mereka tidak bisa mengakses storage aplikasi native iPhone yang terisolasi sandboxing Apple. Dengan Cloud API web ini, OpenClaw bisa mengirim to-do kapan saja 24/7!
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                      <h4 className="text-xs font-bold text-violet-400 uppercase">2. Siri iOS Shortcuts Mendukung Webhook</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Aplikasi Pintasan (Apple Shortcuts) di iPhone memiliki fitur bawaan <em>"Get Contents of URL" (Kirim HTTP POST)</em>. Ini memungkinkan suara Siri kamu mengirimkan to-do langsung ke server ini dalam milidetik tanpa perlu download dari App Store!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Dibuat untuk integrasi mulus iOS + Siri + OpenClaw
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
