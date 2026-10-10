/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { TodoItem, PriorityLevel, SystemInfo } from './types/todo';
import { TodoItemRow } from './components/TodoItemRow';
import { AddTodoModal } from './components/AddTodoModal';
import { LockScreenWidgetModal } from './components/LockScreenWidgetModal';
import { SiriIntegrationModal } from './components/SiriIntegrationModal';
import { OpenClawModal } from './components/OpenClawModal';
import { InstallToPhoneModal } from './components/InstallToPhoneModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { haptics } from './utils/haptics';
import { 
  CheckCircle2, 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Smartphone, 
  Mic, 
  Bot, 
  Layers, 
  Sparkles, 
  RefreshCw, 
  Bell, 
  Trash2,
  Calendar,
  Check,
  ShieldCheck,
  Zap,
  QrCode
} from 'lucide-react';

export default function App() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<PriorityLevel>('medium');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLockScreenModal, setShowLockScreenModal] = useState(false);
  const [showSiriModal, setShowSiriModal] = useState(false);
  const [showOpenClawModal, setShowOpenClawModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  // Fetch todos and system info
  const fetchTodos = async () => {
    try {
      const res = await fetch('/api/todos');
      const data = await res.json();
      if (data.success && Array.isArray(data.todos)) {
        setTodos(data.todos);
      }
    } catch (err) {
      console.error('Failed to fetch todos:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSystemInfo = async () => {
    try {
      const res = await fetch('/api/system/info');
      const data = await res.json();
      if (data.success) {
        setSystemInfo(data);
      }
    } catch (err) {
      console.error('Failed to fetch system info:', err);
    }
  };

  // Keep track of already notified task IDs to prevent duplicate alerts
  const [notifiedTaskIds, setNotifiedTaskIds] = useState<Set<string>>(new Set());

  // Local notification checker loop for due tasks
  useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const checkDueTasks = () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
      const currentDate = String(now.getDate()).padStart(2, '0');
      const todayStr = `${currentYear}-${currentMonth}-${currentDate}`;

      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMins = String(now.getMinutes()).padStart(2, '0');
      const nowTimeStr = `${currentHours}:${currentMins}`;

      todos.forEach(t => {
        if (t.completed || !t.dueDate || !t.dueTime) return;
        if (notifiedTaskIds.has(t.id)) return;

        // Trigger if date is today (or past) and dueTime matches current minute
        if (t.dueDate <= todayStr && t.dueTime <= nowTimeStr) {
          try {
            new Notification(`⏰ ClawTask Reminder [${t.priority.toUpperCase()}]`, {
              body: `${t.title}\nWaktu jatuh tempo: ${t.dueTime}`,
              icon: '/apple-touch-icon.png',
              tag: `due-${t.id}`,
              requireInteraction: true
            });
            setNotifiedTaskIds(prev => new Set(prev).add(t.id));
          } catch (e) {
            console.error('Notification trigger error:', e);
          }
        }
      });
    };

    checkDueTasks();
    const notifInterval = setInterval(checkDueTasks, 15000);
    return () => clearInterval(notifInterval);
  }, [todos, notifiedTaskIds]);

  useEffect(() => {
    fetchTodos();
    fetchSystemInfo();

    // Auto-refresh interval (polling for new tasks pushed by Siri or OpenClaw)
    const interval = setInterval(fetchTodos, 4000);
    return () => clearInterval(interval);
  }, []);

  // Handlers
  const handleToggleTodo = async (id: string, completed: boolean) => {
    // Optimistic UI update
    setTodos(prev =>
      prev.map(t =>
        t.id === id
          ? {
              ...t,
              completed,
              completedAt: completed ? new Date().toISOString() : undefined,
              updatedAt: new Date().toISOString()
            }
          : t
      )
    );

    try {
      await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
    } catch (err) {
      console.error('Failed to toggle todo:', err);
      fetchTodos();
    }
  };

  const handleDeleteTodo = async (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
    try {
      await fetch(`/api/todos/${id}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.error('Failed to delete todo:', err);
      fetchTodos();
    }
  };

  const handleAddTodo = async (todoData: any) => {
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(todoData)
      });
      const data = await res.json();
      if (data.success && data.todo) {
        setTodos(prev => [data.todo, ...prev]);
      }
    } catch (err) {
      console.error('Failed to add todo:', err);
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    haptics.click();
    const titleToAdd = quickTitle.trim();
    setQuickTitle('');

    await handleAddTodo({
      title: titleToAdd,
      priority: quickPriority,
      category: 'General',
      source: 'web'
    });
    haptics.success();
  };

  const handleClearCompleted = async () => {
    const completedTodos = todos.filter(t => t.completed);
    if (completedTodos.length === 0) return;

    haptics.click();
    setTodos(prev => prev.filter(t => !t.completed));

    for (const t of completedTodos) {
      try {
        await fetch(`/api/todos/${t.id}`, { method: 'DELETE' });
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Filter calculations
  const pendingCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;
  const completionRate = todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

  const categories = Array.from(new Set(todos.map(t => t.category).filter(Boolean)));

  const filteredTodos = todos.filter(t => {
    if (selectedStatus === 'pending' && t.completed) return false;
    if (selectedStatus === 'completed' && !t.completed) return false;
    if (selectedPriority !== 'all' && t.priority !== selectedPriority) return false;
    if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchNotes = t.notes && t.notes.toLowerCase().includes(q);
      const matchCat = t.category.toLowerCase().includes(q);
      if (!matchTitle && !matchNotes && !matchCat) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-24 selection:bg-indigo-500 selection:text-white">
      {/* Top iOS Floating Navigation Header */}
      <header className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 py-3.5 transition-all">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  ClawTask
                </h1>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  iOS & Agent Sync
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                To-Do List • Siri Voice Shortcuts • OpenClaw AI Webhook
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            {/* Sync & Settings Button */}
            <button
              onClick={() => {
                haptics.click();
                setShowSiriModal(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700/80 transition active:scale-95 shadow-sm"
              title="Panduan Siri & Integration"
            >
              <Mic className="w-3.5 h-3.5 text-rose-400" />
              <span>Siri</span>
            </button>

            {/* Notification / Widget Settings */}
            <button
              onClick={() => {
                haptics.click();
                setShowLockScreenModal(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 border border-indigo-500/30 transition active:scale-95 shadow-sm"
              title="Aktifkan Notifikasi & Widget"
            >
              <Bell className="w-3.5 h-3.5 text-indigo-400" />
              <span>Notif</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-5 space-y-5 flex-1">
        {/* Dashboard Progress Cards */}
        <div className="grid grid-cols-2 gap-3">
          {/* Card 1: Pending tasks */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold text-base">
              {pendingCount}
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Tugas Aktif</p>
              <p className="text-xs font-bold text-white">Perlu Dikerjakan</p>
            </div>
          </div>

          {/* Card 2: Completed tasks */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-base">
              {completedCount}
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Selesai</p>
              <p className="text-xs font-bold text-white">{completionRate}% Tercapai</p>
            </div>
          </div>
        </div>

        {/* Quick Input Bar (iOS Native Style) */}
        <form onSubmit={handleQuickAdd} className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Ketik tugas cepat atau gunakan suara Siri / OpenClaw..."
              className="w-full pl-4 pr-24 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-md transition"
            />
            {/* Priority Selector Inside Quick Bar */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <select
                value={quickPriority}
                onChange={(e) => setQuickPriority(e.target.value as PriorityLevel)}
                className="bg-slate-800 text-slate-300 text-[10px] font-semibold uppercase rounded-lg px-2 py-1 border border-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Med</option>
                <option value="high">High</option>
                <option value="urgent">Urg</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!quickTitle.trim()}
            className="px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition flex-shrink-0 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Tambah</span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.click();
              setShowAddModal(true);
            }}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex-shrink-0"
            title="Form Detail Tugas Lengkap"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </form>

        {/* Filter & Search Bar */}
        <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-3">
          {/* Status Tabs + Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            {/* Status Pills */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80">
              <button
                onClick={() => {
                  setSelectedStatus('all');
                  haptics.click();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  selectedStatus === 'all'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Semua ({todos.length})
              </button>
              <button
                onClick={() => {
                  setSelectedStatus('pending');
                  haptics.click();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  selectedStatus === 'pending'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Aktif ({pendingCount})
              </button>
              <button
                onClick={() => {
                  setSelectedStatus('completed');
                  haptics.click();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  selectedStatus === 'completed'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Selesai ({completedCount})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tugas atau kategori..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Tags / Priority quick filters */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mr-1">
                Prioritas:
              </span>
              {['all', 'urgent', 'high', 'medium', 'low'].map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setSelectedPriority(p);
                    haptics.click();
                  }}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition ${
                    selectedPriority === p
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {completedCount > 0 && (
              <button
                onClick={handleClearCompleted}
                className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                Hapus Selesai
              </button>
            )}
          </div>
        </div>

        {/* To-Do List Section */}
        <div className="space-y-2.5">
          {isLoading ? (
            <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
              <span className="text-xs">Memuat daftar tugas ClawTask...</span>
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800/80 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {todos.length === 0 ? 'Belum Ada Tugas' : 'Tidak Ada Tugas yang Cocok'}
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  {todos.length === 0
                    ? 'Mulai dengan menambahkan tugas baru di atas, atau minta Siri dan AI Agent OpenClaw untuk mencatatnya!'
                    : 'Coba ubah kata kunci pencarian atau reset filter prioritas.'}
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
              >
                Tambah Tugas Pertama
              </button>
            </div>
          ) : (
            filteredTodos.map((todo, index) => (
              <div
                key={todo.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', index.toString());
                  haptics.click();
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
                  if (isNaN(fromIndex) || fromIndex === index) return;
                  haptics.success();
                  setTodos(prev => {
                    const newArr = [...prev];
                    const [moved] = newArr.splice(fromIndex, 1);
                    newArr.splice(index, 0, moved);
                    return newArr;
                  });
                }}
                className="transition-transform duration-150 active:scale-[0.98] cursor-grab active:cursor-grabbing"
              >
                <TodoItemRow
                  todo={todo}
                  onToggle={handleToggleTodo}
                  onDelete={handleDeleteTodo}
                />
              </div>
            ))
          )}
        </div>
      </main>

      {/* Floating Action Button for Mobile Add */}
      <div className="fixed bottom-6 right-6 z-40 sm:hidden">
        <button
          onClick={() => {
            haptics.click();
            setShowAddModal(true);
          }}
          className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-2xl shadow-indigo-600/50 active:scale-90 transition"
          aria-label="Tambah Tugas"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>

      {/* Offline Alert Indicator */}
      <OfflineIndicator />

      {/* Modals */}
      {showAddModal && (
        <AddTodoModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddTodo}
        />
      )}

      {showLockScreenModal && (
        <LockScreenWidgetModal
          todos={todos}
          systemInfo={systemInfo}
          onClose={() => setShowLockScreenModal(false)}
          onToggleTodo={handleToggleTodo}
        />
      )}

      {showSiriModal && (
        <SiriIntegrationModal
          systemInfo={systemInfo}
          onClose={() => setShowSiriModal(false)}
          onTodoAdded={fetchTodos}
        />
      )}

      {showOpenClawModal && (
        <OpenClawModal
          systemInfo={systemInfo}
          onClose={() => setShowOpenClawModal(false)}
          onTodoAdded={fetchTodos}
        />
      )}

      {showPhoneModal && (
        <InstallToPhoneModal
          appUrl={systemInfo?.appUrl || window.location.href}
          onClose={() => setShowPhoneModal(false)}
        />
      )}
    </div>
  );
}
