import React, { useState } from 'react';
import { TodoItem } from '../types/todo';
import { 
  Check, 
  Trash2, 
  Clock, 
  Tag, 
  Mic, 
  Bot, 
  Globe, 
  Terminal, 
  ChevronDown, 
  ChevronUp,
  AlertTriangle,
  GripVertical
} from 'lucide-react';
import { haptics } from '../utils/haptics';

interface Props {
  todo: TodoItem;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

export const TodoItemRow: React.FC<Props> = ({ todo, onToggle, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCheckboxClick = () => {
    const nextState = !todo.completed;
    if (nextState) {
      haptics.success();
    } else {
      haptics.click();
    }
    onToggle(todo.id, nextState);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    haptics.click();
    onDelete(todo.id);
  };

  // Source Icon & Colors
  const renderSourceBadge = () => {
    switch (todo.source) {
      case 'siri':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
            <Mic className="w-2.5 h-2.5" />
            Siri
          </span>
        );
      case 'openclaw':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            <Bot className="w-2.5 h-2.5" />
            OpenClaw
          </span>
        );
      case 'api':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            <Terminal className="w-2.5 h-2.5" />
            API
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            <Globe className="w-2.5 h-2.5" />
            Manual
          </span>
        );
    }
  };

  const getPriorityStyle = () => {
    switch (todo.priority) {
      case 'urgent':
        return 'text-rose-400 bg-rose-950/40 border-rose-500/30';
      case 'high':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/30';
      case 'medium':
        return 'text-indigo-400 bg-indigo-950/40 border-indigo-500/30';
      case 'low':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30';
    }
  };

  return (
    <div
      className={`group relative rounded-2xl border transition-all duration-200 overflow-hidden ${
        todo.completed
          ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:shadow-lg hover:shadow-black/20'
      }`}
    >
      <div className="p-3.5 sm:p-4 flex items-center gap-3">
        {/* Reorder Grip Handle */}
        <div className="cursor-grab active:cursor-grabbing p-1 text-slate-600 hover:text-slate-300 transition flex-shrink-0 touch-none">
          <GripVertical className="w-4 h-4" />
        </div>

        {/* iOS-Style Tactile Checkbox */}
        <button
          type="button"
          onClick={handleCheckboxClick}
          aria-label={todo.completed ? 'Tandai belum selesai' : 'Tandai selesai'}
          className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
            todo.completed
              ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30 scale-95'
              : 'border-2 border-slate-600 hover:border-indigo-400 active:scale-90 bg-slate-950'
          }`}
        >
          {todo.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Content Details */}
        <div className="flex-1 min-w-0" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            {/* Title */}
            <h4
              className={`text-sm sm:text-base font-medium break-words leading-snug cursor-pointer transition ${
                todo.completed
                  ? 'line-through text-slate-500'
                  : 'text-slate-100 group-hover:text-white'
              }`}
            >
              {todo.title}
            </h4>
          </div>

          {/* Badges / Meta Info */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] text-slate-400">
            {/* Source Badge */}
            {renderSourceBadge()}

            {/* Priority */}
            <span className={`px-2 py-0.5 rounded-full uppercase font-bold tracking-wider text-[9px] border ${getPriorityStyle()}`}>
              {todo.priority}
            </span>

            {/* Category */}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300">
              <Tag className="w-2.5 h-2.5" />
              {todo.category}
            </span>

            {/* Due Date */}
            {todo.dueDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300">
                <Clock className="w-2.5 h-2.5" />
                {todo.dueDate} {todo.dueTime ? `(${todo.dueTime})` : ''}
              </span>
            )}
          </div>

          {/* Expanded detail notes */}
          {isExpanded && todo.notes && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
              <p className="font-semibold text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Catatan:</p>
              {todo.notes}
            </div>
          )}
        </div>

        {/* Delete button & expand toggle */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {todo.notes && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition"
              title="Detail"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}

          <button
            onClick={handleDeleteClick}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
            title="Hapus Tugas"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
