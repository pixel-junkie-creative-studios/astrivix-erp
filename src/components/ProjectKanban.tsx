'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { TaskStatus } from '@/types';
import {
  Plus,
  User,
  ArrowRight,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';

export const ProjectKanban: React.FC = () => {
  const { kanbanTasks, updateTaskStatus, addTask, deleteTask, currentUser, isFounder } = useErp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClient, setNewClient] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDept] = useState('Marketing & Operations');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newBudget, setNewBudget] = useState('₹20,000');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const columns: { id: TaskStatus; label: string; badgeClass: string }[] = [
    { id: 'backlog', label: 'To Do', badgeClass: 'bg-[#f1f5f9] text-[#475569] border-slate-200' },
    { id: 'in_progress', label: 'In Progress', badgeClass: 'bg-[#eff6ff] text-[#1e40af] border-blue-200' },
    { id: 'review', label: 'In Review', badgeClass: 'bg-[#fffbeb] text-[#92400e] border-amber-200' },
    { id: 'delivered', label: 'Completed', badgeClass: 'bg-[#ecfdf5] text-[#065f46] border-emerald-200' },
  ];

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.trim() || !newTitle.trim() || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await addTask({
        client: newClient.trim(),
        title: newTitle.trim(),
        description: newDesc.trim() || newTitle.trim(),
        department: newDept,
        assignee: currentUser.name,
        assigneeId: currentUser.id,
        priority: newPriority,
        deadline: '4:00 PM',
        status: 'in_progress',
        budget: newBudget.trim() || undefined,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to create task.');
        return;
      }
      setNewClient('');
      setNewTitle('');
      setNewDesc('');
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdvanceStatus = async (taskId: string, nextStatus: TaskStatus) => {
    setErrorMsg(null);
    const res = await updateTaskStatus(taskId, nextStatus);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to advance task status.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setErrorMsg(null);
    const res = await deleteTask(taskId);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to delete task.');
    }
  };

  const nextStatusMap: Record<TaskStatus, TaskStatus | null> = {
    backlog: 'in_progress',
    in_progress: 'review',
    review: 'delivered',
    delivered: null,
  };

  const scheduleDays = [
    { day: 26, status: 'completed' },
    { day: 27, status: 'completed' },
    { day: 28, status: 'completed' },
    { day: 29, status: 'completed' },
    { day: 30, status: 'active', label: 'Sprint Delivery' },
    { day: 31, status: 'upcoming' },
    { day: 1, status: 'upcoming' },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans text-[#0f172a]">
      <div className="p-6 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-[#0f172a] tracking-tight">
              Deliverables &amp; Milestones
            </h1>
            <span className="text-[11px] font-mono text-[#065f46] bg-[#ecfdf5] border border-emerald-200/80 px-2.5 py-0.5 rounded-full font-bold">
              Active Projects ({kanbanTasks.length})
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1 font-mono">
            Track client deliverables, work milestones, and deadlines.
          </p>
        </div>

        {isFounder && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsModalOpen(true);
            }}
            className="btn-black-pill text-xs font-bold flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Deliverable</span>
          </button>
        )}
      </div>

      {errorMsg && !isModalOpen && (
        <div className="p-3.5 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-1 hover:bg-rose-100 rounded-full cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Schedule Tracker */}
      <div className="p-5 rounded-[24px] bg-[#ffffff] border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider font-mono">
            Deliverable Sprint Timeline
          </span>
          <div className="text-xs text-[#64748b] mt-0.5">Active Client Projects &amp; Team Target Deadlines</div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {scheduleDays.map((item, idx) => {
            if (item.status === 'active') {
              return (
                <div
                  key={idx}
                  className="px-4 py-2 rounded-full bg-[#0f172a] text-white font-extrabold flex items-center gap-2 shadow-sm font-mono text-xs shrink-0"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Day {item.day}</span>
                  <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">{item.label}</span>
                </div>
              );
            }
            if (item.status === 'completed') {
              return (
                <div
                  key={idx}
                  className="w-10 h-10 rounded-full bg-[#f1f5f9] border border-slate-200 text-[#475569] font-mono text-xs font-bold flex items-center justify-center shrink-0"
                >
                  {item.day}
                </div>
              );
            }
            return (
              <div
                key={idx}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 text-[#0f172a] font-mono text-xs font-extrabold flex items-center justify-center shrink-0"
              >
                {item.day}
              </div>
            );
          })}
        </div>
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colTasks = kanbanTasks.filter((t) => t.status === col.id);

          return (
            <div
              key={col.id}
              className="p-5 rounded-[28px] bg-[#ffffff] border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] flex flex-col min-h-[480px]"
            >
              <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100">
                <span className={`text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${col.badgeClass}`}>
                  {col.label}
                </span>
                <span className="text-xs font-mono text-[#0f172a] font-bold px-2.5 py-0.5 rounded-full bg-[#f1f5f9] border border-slate-200/80">
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto">
                {colTasks.map((task) => {
                  const nextStatus = nextStatusMap[task.status];
                  const isCritical = task.priority === 'critical' || task.priority === 'high';
                  const progressPct =
                    task.status === 'delivered'
                      ? 100
                      : task.status === 'review'
                      ? 80
                      : task.status === 'in_progress'
                      ? 55
                      : 20;

                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/80 hover:border-slate-300 transition space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2 font-mono text-xs">
                        <span className="font-extrabold text-[#0f172a] text-sm">{task.client}</span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold border ${
                              isCritical
                                ? 'bg-[#fff1f2] text-[#9f1239] border-rose-200'
                                : 'bg-[#eff6ff] text-[#1e40af] border-blue-200'
                            }`}
                          >
                            {task.priority}
                          </span>
                          {isFounder && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteTask(task.id)}
                              className="p-1 rounded-full text-[#64748b] hover:text-[#9f1239] hover:bg-rose-50 cursor-pointer"
                              title="Delete Task"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[#0f172a]">{task.title}</h4>
                        <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">{task.description}</p>
                      </div>

                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between text-[10px] font-mono text-[#64748b]">
                          <span>Progress</span>
                          <span className="text-[#0f172a] font-bold">{progressPct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div className="h-full bg-[#0f172a] rounded-full" style={{ width: `${progressPct}%` }} />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-[#475569] font-mono">
                        <div className="flex items-center gap-1.5 text-[#0f172a]">
                          <User className="w-3.5 h-3.5 text-[#64748b]" />
                          <span>{task.assignee}</span>
                        </div>
                        {task.budget && isFounder && (
                          <div className="text-[#065f46] font-bold">{task.budget}</div>
                        )}
                      </div>

                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => void handleAdvanceStatus(task.id, nextStatus)}
                          className="w-full py-2 rounded-xl bg-white hover:bg-[#0f172a] hover:text-white text-[#0f172a] text-[11px] font-semibold border border-slate-200 transition flex items-center justify-center gap-1.5 mt-1 cursor-pointer"
                        >
                          <span>Advance to {columns.find((c) => c.id === nextStatus)?.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm font-sans">
          <div className="relative w-full max-w-md rounded-[28px] bg-[#ffffff] border border-slate-200 p-6 shadow-2xl font-mono text-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-[#0f172a]">Create Sprint Deliverable</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-full hover:bg-[#f1f5f9] cursor-pointer">
                <X className="w-4 h-4 text-[#64748b]" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-2xl bg-[#fff1f2] border border-rose-200 text-[#9f1239] text-xs font-medium flex items-center gap-2 font-sans">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleCreateTask(e)} className="space-y-3">
              <div>
                <label className="block text-[11px] text-[#64748b] mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  placeholder="DDCC Clinic"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#64748b] mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Meta Ad Hooks & Landing Page Funnel"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#64748b] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Deliverable specifications..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#64748b] mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'low' | 'medium' | 'high' | 'critical')}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#64748b] mb-1">Contract Budget</label>
                  <input
                    type="text"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#f8fafc] border border-slate-200 text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#f1f5f9] text-[#475569] hover:text-[#0f172a] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-black-pill text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
