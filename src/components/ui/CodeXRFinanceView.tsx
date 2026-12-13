'use client';

import React, { useState } from 'react';
import { useErp } from '@/lib/store';
import { InvoiceRecord } from '@/types';
import { Plus, Edit3, Trash2, CheckCircle2, X, Printer } from 'lucide-react';

const parseAmount = (val?: string) => {
  if (!val) return 0;
  const num = Number(val.replace(/[^\d.]/g, ''));
  return Number.isFinite(num) ? num : 0;
};

const formatInr = (num: number) => `₹${Math.max(0, num).toLocaleString('en-IN')}`;

export const CodeXRFinanceView: React.FC = () => {
  const { invoices, addInvoice, updateInvoice, deleteInvoice } = useErp();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(invoices[0]?.id || 'inv-d4');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<InvoiceRecord | null>(null);
  const [printInvoice, setPrintInvoice] = useState<InvoiceRecord | null>(null);

  const [company, setCompany] = useState('');
  const [client, setClient] = useState('');
  const [amount, setAmount] = useState('₹20,000');
  const [paidAmount, setPaidAmount] = useState('₹0');
  const [due, setDue] = useState('November Billing');
  const [status, setStatus] = useState<InvoiceRecord['status']>('Partial');
  const [itemDesc, setItemDesc] = useState('Monthly Marketing & Lead Gen Retainer');

  const getPaidFor = (inv: InvoiceRecord) => {
    if (inv.status === 'Paid') return parseAmount(inv.amount);
    return parseAmount(inv.paidAmount || '0');
  };

  const getBalanceFor = (inv: InvoiceRecord) => {
    return Math.max(0, parseAmount(inv.amount) - getPaidFor(inv));
  };

  const filteredInvoices = invoices.filter((inv) => {
    const bal = getBalanceFor(inv);
    if (statusFilter === 'Paid') return bal === 0 && inv.status === 'Paid';
    if (statusFilter === 'Pending') return bal > 0 || inv.status !== 'Paid';
    return true;
  });

  const selectedInvoice =
    invoices.find((i) => i.id === selectedInvoiceId) || filteredInvoices[0] || invoices[0];

  const totalInvoiced = invoices.reduce((acc, i) => acc + parseAmount(i.amount), 0);
  const totalPaid = invoices.reduce((acc, i) => acc + getPaidFor(i), 0);
  const totalBalancePending = Math.max(0, totalInvoiced - totalPaid);

  const openCreate = () => {
    setEditing(null);
    setCompany('');
    setClient('');
    setAmount('₹20,000');
    setPaidAmount('₹0');
    setDue('December Billing');
    setStatus('Active Review');
    setItemDesc('Monthly Marketing & Lead Gen Retainer');
    setIsModalOpen(true);
  };

  const openEdit = (inv: InvoiceRecord) => {
    setEditing(inv);
    setCompany(inv.company);
    setClient(inv.client);
    setAmount(inv.amount);
    setPaidAmount(inv.status === 'Paid' ? inv.amount : inv.paidAmount || '₹0');
    setDue(inv.due);
    setStatus(inv.status);
    setItemDesc(inv.items[0]?.desc || 'Retainer');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;

    const totalNum = parseAmount(amount);
    const paidNum = status === 'Paid' ? totalNum : Math.min(totalNum, parseAmount(paidAmount));
    const computedStatus: InvoiceRecord['status'] =
      paidNum >= totalNum && totalNum > 0
        ? 'Paid'
        : paidNum > 0
        ? 'Partial'
        : status === 'Paid'
        ? 'Active Review'
        : status;

    if (editing) {
      updateInvoice(editing.id, {
        company: company.trim(),
        client: client.trim() || `${company.trim()} Management`,
        amount: formatInr(totalNum),
        paidAmount: formatInr(paidNum),
        due: due.trim(),
        status: computedStatus,
        items: [{ desc: itemDesc.trim() || 'Retainer Scope', amount: formatInr(totalNum) }],
      });
    } else {
      const created = addInvoice({
        num: `# AST-${String(invoices.length + 1).padStart(3, '0')}`,
        due: due.trim(),
        status: computedStatus,
        amount: formatInr(totalNum),
        paidAmount: formatInr(paidNum),
        company: company.trim(),
        client: client.trim() || `${company.trim()} Management`,
        role: 'Client Retainer',
        items: [{ desc: itemDesc.trim() || 'Retainer Scope', amount: formatInr(totalNum) }],
      });
      setSelectedInvoiceId(created.id);
    }
    setIsModalOpen(false);
  };

  const modalBalancePreview = Math.max(0, parseAmount(amount) - parseAmount(paidAmount));

  return (
    <div className="space-y-6 text-slate-900 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Invoices, Payments &amp; Balance Pending
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track total invoice amount, partial/paid amounts, and balance payment pending across all clients
          </p>
        </div>

        <button onClick={openCreate} className="btn-black-pill flex items-center gap-2 text-xs cursor-pointer shadow-md self-start sm:self-auto">
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Create Invoice</span>
        </button>
      </div>

      {/* Top 3 KPI Cards: Total Payment, Paid, Balance Payment Pending */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block">Total Payment (Invoiced)</span>
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight block mt-1">
            {formatInr(totalInvoiced)}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">{invoices.length} client invoices</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block">Total Paid Received</span>
          <span className="text-3xl font-extrabold text-emerald-700 tracking-tight block mt-1">
            {formatInr(totalPaid)}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">Settled to date</span>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block">Balance Payment Pending</span>
          <span className="text-3xl font-extrabold text-amber-600 tracking-tight block mt-1">
            {formatInr(totalBalancePending)}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">Remaining receivable</span>
        </div>
      </div>

      {/* Invoices List + Detail Split Pane */}
      <div className="bg-[#111622] text-white rounded-[32px] p-6 shadow-2xl border border-white/10">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-white">Client Invoices</span>
            <span className="text-xs font-mono text-slate-400">({filteredInvoices.length} items)</span>
          </div>

          <div className="flex items-center p-0.5 rounded-full bg-white/10 border border-white/10 text-xs">
            {(['All', 'Paid', 'Pending'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1 rounded-full transition cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab === 'Pending' ? 'Balance Pending' : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {filteredInvoices.map((inv) => {
              const isSelected = selectedInvoice?.id === inv.id;
              const bal = getBalanceFor(inv);
              const paid = getPaidFor(inv);
              return (
                <div
                  key={inv.id}
                  onClick={() => setSelectedInvoiceId(inv.id)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-white/15 border-white/30 shadow-md'
                      : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">{inv.num}</span>
                      <span className="text-[10px] text-slate-400">{inv.due}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-200">{inv.company}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      Paid: {formatInr(paid)} · Bal: {formatInr(bal)}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-xs text-white">{inv.amount}</div>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full mt-1 inline-block ${
                      bal === 0
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {bal === 0 ? 'Paid' : `Bal ${formatInr(bal)}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedInvoice && (
            <div className="lg:col-span-7 rounded-[26px] bg-[#1a2230] border border-white/10 p-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-start justify-between pb-3 border-b border-white/10">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Invoice Details</span>
                    <div className="font-extrabold text-xl text-white mt-0.5">{selectedInvoice.num}</div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Client Account</span>
                    <div className="font-bold text-sm text-white">{selectedInvoice.company}</div>
                    <div className="text-[11px] text-slate-400">{selectedInvoice.client}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Deliverable Scope Breakdown</span>
                  {selectedInvoice.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] text-xs">
                      <span className="text-slate-300">{item.desc}</span>
                      <span className="font-mono font-bold text-white">{item.amount}</span>
                    </div>
                  ))}
                </div>

                {/* Payment Summary Row */}
                <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Payment</span>
                    <span className="font-extrabold text-sm text-white">{selectedInvoice.amount}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Paid</span>
                    <span className="font-extrabold text-sm text-emerald-400">{formatInr(getPaidFor(selectedInvoice))}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Balance Pending</span>
                    <span className="font-extrabold text-sm text-amber-400">{formatInr(getBalanceFor(selectedInvoice))}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 mt-4 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Balance Pending</span>
                  <span className="text-2xl font-extrabold text-white tracking-tight">
                    {formatInr(getBalanceFor(selectedInvoice))}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setPrintInvoice(selectedInvoice)}
                    className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Invoice</span>
                  </button>
                  <button
                    onClick={() => openEdit(selectedInvoice)}
                    className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => deleteInvoice(selectedInvoice.id)}
                    className="px-3.5 py-2 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                  {getBalanceFor(selectedInvoice) > 0 && (
                    <button
                      onClick={() =>
                        updateInvoice(selectedInvoice.id, {
                          status: 'Paid',
                          paidAmount: selectedInvoice.amount,
                        })
                      }
                      className="px-5 py-2 rounded-full bg-white text-slate-900 font-extrabold text-xs hover:bg-slate-200 transition cursor-pointer shadow-md flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Fully Paid</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-[32px] p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                {editing ? `Edit Invoice ${editing.num}` : 'Create Client Invoice'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-500 block mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Client Name (e.g., DDCC Clinic)"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-500 block mb-1">Total Payment</label>
                  <input
                    type="text"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g., ₹25,000"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-500 block mb-1">Paid Amount</label>
                  <input
                    type="text"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    placeholder="e.g., ₹15,000"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <span className="font-mono text-slate-500">Balance Payment Pending:</span>
                <span className="font-extrabold text-sm text-amber-600">{formatInr(modalBalancePreview)}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-500 block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as InvoiceRecord['status'])}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial (Balance Pending)</option>
                    <option value="Active Review">Active Review</option>
                    <option value="Viewed">Viewed</option>
                    <option value="Unsent">Unsent</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-500 block mb-1">Billing Period</label>
                  <input
                    type="text"
                    value={due}
                    onChange={(e) => setDue(e.target.value)}
                    placeholder="e.g., November Billing"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-500 block mb-1">Deliverable / Work Scope</label>
                <input
                  type="text"
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Deliverable Scope"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-semibold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-black-pill text-xs font-bold cursor-pointer">
                  {editing ? 'Save Invoice' : 'Create Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {printInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 print:static print:bg-white print:p-0">
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 w-full max-w-2xl shadow-2xl space-y-6 text-slate-900 print:border-none print:shadow-none print:rounded-none print:max-w-none">
            <div className="flex items-start justify-between pb-5 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Astrivix Digital Agency · Tax &amp; Retainer Invoice
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Invoice {printInvoice.num}
                </h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  Billing Period: <strong className="text-slate-800">{printInvoice.due}</strong>
                </div>
              </div>

              <div className="text-right space-y-1">
                <span
                  className={`inline-block text-[11px] font-mono font-bold px-3 py-1 rounded-full border ${
                    getBalanceFor(printInvoice) === 0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {getBalanceFor(printInvoice) === 0 ? 'PAID IN FULL' : printInvoice.status.toUpperCase()}
                </span>
                <div className="text-[11px] font-mono text-slate-400">
                  Generated {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400">Billed To</div>
                <div className="font-extrabold text-sm text-slate-900 mt-0.5">{printInvoice.company}</div>
                <div className="text-slate-600">{printInvoice.client}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono uppercase text-slate-400">Issued By</div>
                <div className="font-extrabold text-sm text-slate-900 mt-0.5">Astrivix ERP Studio</div>
                <div className="text-slate-600">Finance &amp; Operations Desk</div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-3">Deliverable / Scope</th>
                    <th className="text-right px-4 py-3">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {printInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-slate-800 font-medium">{item.desc}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Amount</span>
                <span className="text-base font-extrabold text-slate-900">{printInvoice.amount}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Paid Received</span>
                <span className="text-base font-extrabold text-emerald-700">
                  {formatInr(getPaidFor(printInvoice))}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Balance Due</span>
                <span className="text-base font-extrabold text-amber-600">
                  {formatInr(getBalanceFor(printInvoice))}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 print:hidden">
              <button
                type="button"
                onClick={() => setPrintInvoice(null)}
                className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-black-pill text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
