'use client';

import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Printer,
  Download,
  Building2,
  CheckCircle2,
  FileText,
  DollarSign,
  Receipt,
  Sparkles,
} from 'lucide-react';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface ClientInvoiceData {
  id: string;
  clientName: string;
  clientContact: string;
  clientEmail: string;
  clientGstin: string;
  clientAddress: string;
  currency: 'INR' | 'USD';
  items: InvoiceItem[];
  gstRate: number; // 0 or 18
  issueDate: string;
  dueDate: string;
  notes: string;
  status: 'Unsent' | 'Viewed' | 'Paid';
}

const PRESET_CLIENTS = [
  {
    name: 'Apex FinTech India',
    contact: 'Vikram Mehta',
    email: 'billing@apexfintech.in',
    gstin: '27AABCA5432B1Z8',
    address: 'Level 14, Bandra Kurla Complex, Mumbai, MH',
    currency: 'INR' as const,
  },
  {
    name: 'Modra Ink Creative Labs',
    contact: 'Sophie Zhang',
    email: 'finance@modraink.com',
    gstin: '07AAACM9981K1Z2',
    address: '88 Design Avenue, Indiranagar, Bengaluru, KA',
    currency: 'INR' as const,
  },
  {
    name: 'BlueRock Corp',
    contact: 'Maria Jones',
    email: 'accounts@bluerockcorp.com',
    gstin: '32AABCB4411C1Z4',
    address: 'Infopark Phase II, Kochi, Kerala, India',
    currency: 'INR' as const,
  },
  {
    name: 'Starlight Bio Labs',
    contact: 'Dr. Aris Thorne',
    email: 'procurement@starlightbio.io',
    gstin: 'EXPORT-US-DELAWARE',
    address: '100 Innovation Way, Boston, MA, USA',
    currency: 'USD' as const,
  },
];

interface ClientInvoiceGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveInvoice: (invoice: ClientInvoiceData) => void;
  initialInvoice?: ClientInvoiceData;
}

export const ClientInvoiceGeneratorModal: React.FC<ClientInvoiceGeneratorModalProps> = ({
  isOpen,
  onClose,
  onSaveInvoice,
  initialInvoice,
}) => {
  const [invoiceId, setInvoiceId] = useState(
    initialInvoice?.id || `#AX-${Math.floor(100 + Math.random() * 900)}-${Math.floor(10 + Math.random() * 90)}`
  );
  const [clientName, setClientName] = useState(initialInvoice?.clientName || 'Apex FinTech India');
  const [clientContact, setClientContact] = useState(initialInvoice?.clientContact || 'Vikram Mehta');
  const [clientEmail, setClientEmail] = useState(initialInvoice?.clientEmail || 'billing@apexfintech.in');
  const [clientGstin, setClientGstin] = useState(initialInvoice?.clientGstin || '27AABCA5432B1Z8');
  const [clientAddress, setClientAddress] = useState(
    initialInvoice?.clientAddress || 'Level 14, Bandra Kurla Complex, Mumbai, MH'
  );
  const [currency, setCurrency] = useState<'INR' | 'USD'>(initialInvoice?.currency || 'INR');
  const [gstRate, setGstRate] = useState<number>(initialInvoice?.gstRate ?? 18);
  const [issueDate, setIssueDate] = useState(
    initialInvoice?.issueDate || new Date().toISOString().split('T')[0]
  );
  const [dueDate, setDueDate] = useState(
    initialInvoice?.dueDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState(
    initialInvoice?.notes || 'Payment due within 14 days of invoice receipt. Standard electronic transfer accepted.'
  );

  const [items, setItems] = useState<InvoiceItem[]>(
    initialInvoice?.items || [
      { id: '1', description: 'Enterprise Client Acquisition Architecture & Funnel Strategy', quantity: 1, rate: 125000 },
      { id: '2', description: 'Interactive Client Workspace & Experience Walkthrough Integration', quantity: 1, rate: 75000 },
      { id: '3', description: 'Performance Ad Campaign Orchestration & Creative Delivery', quantity: 1, rate: 45000 },
    ]
  );

  const [previewMode, setPreviewMode] = useState(false);

  if (!isOpen) return null;

  const handleSelectClient = (name: string) => {
    const found = PRESET_CLIENTS.find((c) => c.name === name);
    if (found) {
      setClientName(found.name);
      setClientContact(found.contact);
      setClientEmail(found.email);
      setClientGstin(found.gstin);
      setClientAddress(found.address);
      setCurrency(found.currency);
      if (found.currency === 'USD') setGstRate(0);
      else setGstRate(18);
    } else {
      setClientName(name);
    }
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item-${Date.now()}`,
        description: 'Client Acquisition Strategy & Execution',
        quantity: 1,
        rate: 25000,
      },
    ]);
  };

  const handleUpdateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  // Calculations
  const subTotal = items.reduce((acc, curr) => acc + (Number(curr.quantity) || 0) * (Number(curr.rate) || 0), 0);
  const gstAmount = (subTotal * gstRate) / 100;
  const grandTotal = subTotal + gstAmount;

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  const formatMoney = (val: number) => {
    return currency === 'INR'
      ? `${currencySymbol} ${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
      : `${currencySymbol} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleSave = () => {
    onSaveInvoice({
      id: invoiceId,
      clientName,
      clientContact,
      clientEmail,
      clientGstin,
      clientAddress,
      currency,
      items,
      gstRate,
      issueDate,
      dueDate,
      notes,
      status: 'Unsent',
    });
    onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      {/* Outer Modal Container */}
      <div className="relative w-full max-w-4xl bg-[#11121d] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto text-white">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#141624]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400/10 text-lime-400 flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">Client Invoice Generator</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-lime-400/10 text-lime-400 border border-lime-400/30">
                  GST / Corporate Compliant
                </span>
              </div>
              <p className="text-xs text-zinc-400">Generate, customize and print corporate invoices for Astrivix clients</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border flex items-center gap-1.5 ${
                previewMode
                  ? 'bg-lime-400 text-black font-bold border-lime-400'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{previewMode ? 'Edit Details' : 'Print Preview'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {previewMode ? (
            /* ================= PRINT PREVIEW (A4 INVOICE CANVAS) ================= */
            <div id="astrivix-printable-invoice" className="bg-white text-zinc-900 rounded-2xl p-8 sm:p-10 shadow-2xl font-sans space-y-8 max-w-3xl mx-auto">
              {/* Invoice Top Branding */}
              <div className="flex items-start justify-between border-b pb-6 border-zinc-200">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <img
                      src="/astrivixwhitetransprnts.png"
                      alt="Astrivix"
                      className="h-9 w-auto filter invert"
                    />
                    <div>
                      <h1 className="text-xl font-black tracking-tight text-black">ASTRIVIX TECHNOLOGIES</h1>
                      <div className="text-[11px] font-mono text-zinc-600">Private Executive Client Acquisition &amp; Media</div>
                    </div>
                  </div>
                  <div className="text-xs text-zinc-600 space-y-0.5 pt-1">
                    <div>GSTIN: <strong className="text-zinc-900 font-mono">32AABCA1234F1Z5</strong></div>
                    <div>Domain: <span className="text-black font-medium">astrivix.in</span> • contact@astrivix.in</div>
                    <div>Infopark Technology Campus, Kochi, Kerala, India - 682042</div>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <span className="text-xs uppercase tracking-widest font-bold text-black bg-neutral-100 px-2.5 py-1 rounded">
                    Tax Invoice
                  </span>
                  <div className="text-xl font-bold font-mono text-zinc-900 pt-1">{invoiceId}</div>
                  <div className="text-xs text-zinc-600">
                    Date: <strong className="text-zinc-900">{issueDate}</strong>
                  </div>
                  <div className="text-xs text-zinc-600">
                    Due: <strong className="text-zinc-900">{dueDate}</strong>
                  </div>
                </div>
              </div>

              {/* Bill To & Client Info */}
              <div className="grid grid-cols-2 gap-8 text-xs bg-zinc-50 p-4 rounded-xl border border-zinc-200">
                <div>
                  <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-1">
                    Billed To:
                  </span>
                  <div className="text-sm font-bold text-zinc-900">{clientName}</div>
                  <div className="text-zinc-700 mt-0.5">{clientContact} • {clientEmail}</div>
                  <div className="text-zinc-600 mt-1">{clientAddress}</div>
                  {clientGstin && (
                    <div className="mt-1 font-mono text-zinc-700">
                      Client GSTIN: <strong>{clientGstin}</strong>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider block mb-1">
                    Payable Balance:
                  </span>
                  <div className="text-2xl font-black text-black font-mono tracking-tight">
                    {formatMoney(grandTotal)}
                  </div>
                  <div className="text-[11px] text-zinc-600 mt-1">Payment Method: NEFT / RTGS / Corporate Wire</div>
                  {initialInvoice?.status === 'Paid' ? (
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded border-2 border-emerald-600 bg-emerald-50 text-emerald-800 font-bold uppercase tracking-wider text-[11px]">
                      ✓ PAID &amp; SETTLED IN FULL
                    </div>
                  ) : (
                    <div className="text-[11px] font-medium text-emerald-700">Status: Pending Transfer</div>
                  )}
                </div>
              </div>

              {/* Line Items Table */}
              <div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-zinc-900 text-zinc-900 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-2.5">Description</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right">Unit Rate</th>
                      <th className="py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {items.map((item, index) => (
                      <tr key={index} className="text-zinc-800">
                        <td className="py-3 font-medium">{item.description}</td>
                        <td className="py-3 text-center font-mono">{item.quantity}</td>
                        <td className="py-3 text-right font-mono">{formatMoney(item.rate)}</td>
                        <td className="py-3 text-right font-mono font-bold">{formatMoney(item.quantity * item.rate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals & Tax Breakdown */}
              <div className="flex justify-end pt-4 border-t border-zinc-200">
                <div className="w-72 space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-600">
                    <span>Taxable Subtotal:</span>
                    <span className="font-mono font-semibold text-zinc-900">{formatMoney(subTotal)}</span>
                  </div>

                  {gstRate > 0 ? (
                    <>
                      <div className="flex justify-between text-zinc-600">
                        <span>CGST (9%):</span>
                        <span className="font-mono text-zinc-900">{formatMoney(gstAmount / 2)}</span>
                      </div>
                      <div className="flex justify-between text-zinc-600">
                        <span>SGST / UTGST (9%):</span>
                        <span className="font-mono text-zinc-900">{formatMoney(gstAmount / 2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-zinc-600">
                      <span>Export / Zero-Rated GST (0%):</span>
                      <span className="font-mono text-zinc-900">{formatMoney(0)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm font-bold border-t-2 border-zinc-900 pt-2 text-zinc-900">
                    <span>Grand Total:</span>
                    <span className="font-mono text-black text-base">{formatMoney(grandTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Settlement Banking Details & Signature */}
              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-zinc-200 text-xs">
                <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 space-y-1">
                  <div className="font-bold text-zinc-900 uppercase text-[10px] tracking-wide">
                    Bank Settlement Credentials
                  </div>
                  <div className="text-zinc-700">Account: <strong>Astrivix Technologies</strong></div>
                  <div className="text-zinc-700">Bank: <strong>ICICI Bank, Infopark Branch</strong></div>
                  <div className="text-zinc-700 font-mono">A/C No: <strong>412905001928</strong></div>
                  <div className="text-zinc-700 font-mono">IFSC Code: <strong>ICIC0004129</strong></div>
                  <div className="text-zinc-700 font-mono">UPI VPA: <strong>astrivix@icici</strong></div>
                </div>

                <div className="flex flex-col justify-between text-right">
                  <div className="text-[11px] text-zinc-600 italic">
                    "{notes}"
                  </div>
                  <div>
                    <div className="font-serif italic text-base text-zinc-900 mb-1">Dwaiiypayan Chakrabhorthy</div>
                    <div className="text-[10px] uppercase font-bold text-zinc-600">Authorized Signatory • Astrivix</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ================= EDIT MODE FORM ================= */
            <div className="space-y-6">
              {/* Quick Client Selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Select Existing Client or Enter New:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_CLIENTS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectClient(c.name)}
                      className={`p-2.5 rounded-xl text-left border transition text-xs ${
                        clientName === c.name
                          ? 'bg-lime-400/15 border-lime-400 text-white'
                          : 'bg-white/5 border-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <div className="font-semibold truncate">{c.name}</div>
                      <div className="text-[10px] text-zinc-500 truncate">{c.currency} • {c.contact}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Invoice Metas */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white/[0.02] p-4 rounded-2xl border border-white/5 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Invoice ID</label>
                  <input
                    type="text"
                    value={invoiceId}
                    onChange={(e) => setInvoiceId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-lime-400"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => {
                      const val = e.target.value as 'INR' | 'USD';
                      setCurrency(val);
                      if (val === 'USD') setGstRate(0);
                      else setGstRate(18);
                    }}
                    className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-lime-400"
                  >
                    <option value="INR" className="bg-[#11121d]">INR (₹) - Domestic</option>
                    <option value="USD" className="bg-[#11121d]">USD ($) - International</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-lime-400"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Payment Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-lime-400"
                  />
                </div>
              </div>

              {/* Client Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Client Business Name</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-lime-400"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Contact Person &amp; Email</label>
                  <input
                    type="text"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-lime-400"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Client GSTIN / Tax ID</label>
                  <input
                    type="text"
                    value={clientGstin}
                    onChange={(e) => setClientGstin(e.target.value)}
                    placeholder="27AABCA5432B1Z8"
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white font-mono focus:outline-none focus:border-lime-400"
                  />
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300">Deliverables &amp; Billable Items:</span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-xs text-lime-400 hover:text-lime-300 font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Line Item
                  </button>
                </div>

                <div className="space-y-2">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2.5 items-center p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs"
                    >
                      <div className="col-span-6">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                          placeholder="Service description"
                          className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-lime-400"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdateItem(item.id, 'quantity', Number(e.target.value))}
                          placeholder="Qty"
                          className="w-full px-2.5 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white text-center font-mono focus:outline-none focus:border-lime-400"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          value={item.rate}
                          onChange={(e) => handleUpdateItem(item.id, 'rate', Number(e.target.value))}
                          placeholder="Unit rate"
                          className="w-full px-2.5 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white text-right font-mono focus:outline-none focus:border-lime-400"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Calculation Summary Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">GST Application</label>
                  <select
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white focus:outline-none focus:border-lime-400"
                  >
                    <option value={18} className="bg-[#11121d]">18% GST (CGST 9% + SGST 9%) - Domestic</option>
                    <option value={0} className="bg-[#11121d]">0% GST (Zero-Rated / Export / SEZ)</option>
                  </select>
                  <p className="text-[10px] text-zinc-500 mt-1">Automatic CGST/SGST split applied on tax invoice.</p>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-right space-y-1">
                  <div className="text-zinc-400 text-xs">Subtotal: <strong className="text-white font-mono">{formatMoney(subTotal)}</strong></div>
                  <div className="text-zinc-400 text-xs">GST ({gstRate}%): <strong className="text-white font-mono">{formatMoney(gstAmount)}</strong></div>
                  <div className="text-sm font-bold text-white pt-1 border-t border-white/10">
                    Grand Total: <span className="text-lime-400 font-mono">{formatMoney(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-[#141624]">
          <div className="text-xs text-zinc-400">
            {previewMode ? 'Ready for printing or PDF export' : 'Review live tax calculation before saving'}
          </div>

          <div className="flex items-center gap-2.5">
            {previewMode && (
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save as PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-lime-400 hover:bg-lime-500 text-black text-xs font-bold flex items-center gap-1.5 transition shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save &amp; Add to Invoices</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
