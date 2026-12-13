'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { TaskStatus } from '@/types';
import {
  Layers,
  Plus,
  User,
  ArrowRight,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

export const ProjectKanban: React.FC = () => {
  const { kanbanTasks, updateTaskStatus, addTask, currentUser } = useErp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClient, setNewClient] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDept] = useState('Engineering');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newBudget, setNewBudget] = useState('₹8,50,000');

  const columns: { id: TaskStatus; label: string; accent: string }[] = [
    { id: 'backlog', label: 'To Do', accent: 'text-[#848e9f]' },
    { id: 'in_progress', label: 'In Progress', accent: 'text-[#a3e635]' },
    { id: 'review', label: 'In Review', accent: 'text-amber-400' },
    { id: 'delivered', label: 'Completed', accent: 'text-emerald-400' },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient || !newTitle) return;

    addTask({
      client: newClient,
      title: newTitle,
      description: newDesc,
      department: newDept,
      assignee: currentUser.name,
      priority: newPriority,
      deadline: 'Sprint Q4',
      status: 'in_progress',
      budget: newBudget,
    });

    setNewClient('');
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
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
    { day: 30, status: 'active', label: 'Phase 3 Delivery' },
    { day: 31, status: 'upcoming' },
    { day: 1, status: 'upcoming' },
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in font-sans">
      
      <div className="p-6 rounded-[28px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Deliverables &amp; Milestones
            </h1>
            <span className="text-[11px] font-mono text-black bg-[#a3e635] px-2.5 py-0.5 rounded-full font-bold">
              Active Projects
            </span>
          </div>
          <p className="text-xs text-[#848e9f] mt-1 font-mono">
            Track client deliverables, work milestones, and deadlines.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-[#a3e635]/20 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Deliverable</span>
        </button>
      </div>

      {/* Schedule Tracker */}
      <div className="p-5 rounded-[24px] bg-[#14171f] border border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            October – November Deliverable Timeline
          </span>
          <div className="text-xs text-[#848e9f] mt-0.5">Active Client Projects &amp; Team Target Deadlines</div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {scheduleDays.map((item, idx) => {
            if (item.status === 'active') {
              return (
                <div
                  key={idx}
                  className="px-4 py-2 rounded-full bg-[#a3e635] text-black font-extrabold flex items-center gap-2 shadow-lg shadow-[#a3e635]/20 font-mono text-xs"
                >
                  <span className="w-2 h-2 rounded-full bg-black animate-ping" />
                  <span>Day {item.day}</span>
                  <span className="text-[10px] bg-black/10 px-2 py-0.5 rounded-full">{item.label}</span>
                </div>
              );
            }
            if (item.status === 'completed') {
              return (
                <div
                  key={idx}
                  className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.1] text-white/80 font-mono text-xs font-bold flex items-center justify-center shrink-0"
                >
                  {item.day}
                </div>
              );
            }
            return (
              <div
                key={idx}
                className="w-10 h-10 rounded-full bg-white text-black font-mono text-xs font-extrabold flex items-center justify-center shrink-0"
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
              className="p-5 rounded-[28px] bg-[#14171f] border border-white/[0.08] shadow-xl flex flex-col min-h-[500px]"
            >
              <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-white/[0.06]">
                <span className={`text-xs font-mono font-bold uppercase tracking-wider ${col.accent}`}>
                  {col.label}
                </span>
                <span className="text-xs font-mono text-black font-bold px-2 py-0.5 rounded-full bg-[#a3e635]">
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto">
                {colTasks.map((task) => {
                  const nextStatus = nextStatusMap[task.status];
                  const isCritical = task.priority === 'critical';

                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl bg-[#1a1e28] border border-white/[0.06] hover:border-white/[0.16] transition space-y-3"
                    >
                      <div className="flex items-start justify-between font-mono text-xs">
                        <span className="font-extrabold text-white text-sm">
                          {task.client}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold border ${
                            isCritical
                              ? 'text-rose-400 border-rose-500/40 bg-rose-500/10'
                              : 'text-[#a3e635] border-[#a3e635]/40 bg-[#a3e635]/10'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-white">
                          {task.title}
                        </h4>
                        <p className="text-[11px] text-[#848e9f] mt-1 leading-relaxed">
                          {task.description}
                        </p>
                      </div>

                      
                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between text-[10px] font-mono text-[#848e9f]">
                          <span>Work in Progress</span>
                          <span className="text-[#a3e635] font-bold">75%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
                          <div className="h-full bg-[#a3e635] rounded-full" style={{ width: '75%' }} />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-[#848e9f] font-mono">
                        <div className="flex items-center gap-1.5 text-white">
                          <User className="w-3.5 h-3.5 text-[#a3e635]" />
                          <span>{task.assignee}</span>
                        </div>
                        {task.budget && (
                          <div className="text-[#a3e635] font-bold">{task.budget}</div>
                        )}
                      </div>

                      {nextStatus && (
                        <button
                          onClick={() => updateTaskStatus(task.id, nextStatus)}
                          className="w-full py-2 rounded-xl bg-white/[0.05] hover:bg-[#a3e635] hover:text-black text-[#cbd5e1] text-[11px] font-semibold border border-white/[0.06] transition flex items-center justify-center gap-1.5 mt-1"
                        >
                          <span>Advance to {columns.find((c) => c.id === nextStatus)?.label.split(' ')[0]}</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in font-sans">
          <div className="relative w-full max-w-md rounded-[28px] bg-[#14171f] border border-white/[0.1] p-6 shadow-2xl font-mono text-xs">
            <h3 className="text-sm font-bold text-white mb-4">Create Campaign Sprint Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  placeholder="Starlight Bio"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Edge Caching SOP Validation"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#848e9f] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Deliverable specifications..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#848e9f] mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'low' | 'medium' | 'high' | 'critical')}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#848e9f] mb-1">Contract Budget</label>
                  <input
                    type="text"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0b0d11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#a3e635]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-full text-[#848e9f] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#a3e635] hover:bg-[#bef264] text-black font-bold"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
