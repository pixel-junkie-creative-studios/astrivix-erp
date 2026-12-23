'use client';

import React, { useState } from 'react';
import { AstrivixMark } from '@/components/brand/AstrivixMark';
import {
  X,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  FileText,
  Receipt,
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
  gstRate: number;
  issueDate: string;
  dueDate: string;
  notes: string;
  status: 'Unsent' | 'Viewed' | 'Paid';
}

const PRESET_CLIENTS = [
  {
    name: 'DDCC Clinic',
    contact: 'DDCC Clinic Desk',
    email: 'contact@ddccclinic.in',
    gstin: '32AABCD1029F1Z8',
    address: 'Kochi, Kerala, India',
    currency: 'INR' as const,
  },
  {
    name: 'D4 Princess Tower',
    contact: 'D4 Princess Tower Desk',
    email: 'contact@d4princesstower.in',
    gstin: '32AABCD4411C1Z4',
    address: 'Kochi, Kerala, India',
    currency: 'INR' as const,
  },
  {
    name: 'Peekaboo',
    contact: 'Peekaboo Team',
    email: 'hello@peekaboo.in',
    gstin: '32AABCP9981K1Z2',
    address: 'Bengaluru, Karnataka, India',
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
  onSaveInvoice: (invoice: ClientInvoiceData) => void | Promise<void>;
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
  const [clientName, setClientName] = useState(initialInvoice?.clientName || 'DDCC Clinic');
  const [clientContact, setClientContact] = useState(initialInvoice?.clientContact || 'DDCC Clinic Desk');
  const [clientEmail, setClientEmail] = useState(initialInvoice?.clientEmail || 'contact@ddccclinic.in');
  const [clientGstin, setClientGstin] = useState(initialInvoice?.clientGstin || '32AABCD1029F1Z8');
  const [clientAddress, setClientAddress] = useState(
    initialInvoice?.clientAddress || 'Kochi, Kerala, India'
  );
  const [currency, setCurrency] = useState<'INR' | 'USD'>(initialInvoice?.currency || 'INR');
  const [gstRate, setGstRate] = useState<number>(initialInvoice?.gstRate ?? 18);
  const [issueDate, setIssueDate] = useState(
    initialInvoice?.issueDate || new Date().toISOString().split('T')[0]
  );
  const [dueDate, setDueDate] = useState(
    initialInvoice?.dueDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [notes] = useState(
    initialInvoice?.notes || 'Payment due within 14 days of invoice receipt. Standard electronic transfer accepted.'
  );

  const [items, setItems] = useState<InvoiceItem[]>(
    initialInvoice?.items || [
      { id: '1', description: 'Monthly Digital Marketing & Lead Generation Retainer', quantity: 1, rate: 25000 },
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
        rate: 20000,
      },
    ]);
  };

  const handleUpdateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  const subTotal = items.reduce((acc, curr) => acc + (Number(curr.quantity) || 0) * (Number(curr.rate) || 0), 0);
  const gstAmount = (subTotal * gstRate) / 100;
  const grandTotal = subTotal + gstAmount;

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  const formatMoney = (val: number) => {
    return currency === 'INR'
      ? `${currencySymbol} ${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
      : `${currencySymbol} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleSave = async () => {
    await onSaveInvoice({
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-sm overflow-y-auto print:static print:bg-white print:p-0">
      {/* Outer Modal Container (Daylight Studio Ceramic) */}
      <div className="relative w-full max-w-4xl bg-[#ffffff] border border-slate-200 rounded-[28px] shadow-2xl overflow-hidden flex flex-col my-auto text-[#0f172a] print:border-none print:shadow-none print:rounded-none">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-[#f8fafc] print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0f172a] text-white flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-[#0f172a] tracking-tight">Client Invoice Generator</h2>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#065f46] border border-emerald-200 font-semibold">
                  GST / Corporate Compliant
                </span>
              </div>
              <p className="text-xs text-[#64748b]">Generate, customize and print corporate invoices for Astrivix clients</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode(!previewMode)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border flex items-center gap-1.5 cursor-pointer ${
                previewMode
                  ? 'bg-[#0f172a] text-white font-bold border-[#0f172a]'
                  : 'bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{previewMode ? 'Edit Details' : 'Print Preview'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-[#64748b] hover:text-[#0f172a] hover:bg-[#f1f5f9] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto print:max-h-none print:p-0">
          {previewMode ? (
            /* PRINT PREVIEW (A4 INVOICE CANVAS) */
            <div id="astrivix-printable-invoice" className="bg-white text-[#0f172a] rounded-2xl p-8 sm:p-10 border border-slate-200 font-sans space-y-8 max-w-3xl mx-auto print:border-none">
              <div className="flex items-start justify-between border-b pb-6 border-slate-200">
                <div className="space-y-3">
                  <div className="inline-flex items-center px-3.5 py-2 rounded-2xl bg-[#0f172a]">
                    <AstrivixMark variant="lockup" tone="obsidian" size={30} descriptor="CLIENT ACQUISITION & MEDIA" />
                  </div>
                  <div className="text-xs text-[#475569] space-y-0.5 pt-1">
                    <div>GSTIN: <strong className="text-[#0f172a] font-mono">32AABCA1234F1Z5</strong></div>
                    <div>Domain: <span className="text-[#0f172a] font-medium">astrivix.in</span> • romy.ops@astrivix.in</div>
                    <div>Infopark Technology Campus, Kochi, Kerala, India - 682042</div>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <span className="text-xs uppercase tracking-widest font-bold text-[#0f172a] bg-[#f1f5f9] border border-slate-200 px-2.5 py-1 rounded">
                    Tax Invoice
                  </span>
                  <div className="text-xl font-bold font-mono text-[#0f172a] pt-1">{invoiceId}</div>
                  <div className="text-xs text-[#475569]">
                    Date: <strong className="text-[#0f172a]">{issueDate}</strong>
                  </div>
                  <div className="text-xs text-[#475569]">
                    Due: <strong className="text-[#0f172a]">{dueDate}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 text-xs bg-[#f8fafc] p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider block mb-1">
                    Billed To:
                  </span>
                  <div className="text-sm font-bold text-[#0f172a]">{clientName}</div>
                  <div className="text-[#475569] mt-0.5">{clientContact} • {clientEmail}</div>
                  <div className="text-[#64748b] mt-1">{clientAddress}</div>
                  {clientGstin && (
                    <div className="mt-1 font-mono text-[#475569]">
                      Client GSTIN: <strong>{clientGstin}</strong>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold text-[#64748b] uppercase tracking-wider block mb-1">
                    Payable Balance:
                  </span>
                  <div className="text-2xl font-black text-[#0f172a] font-mono tracking-tight">
                    {formatMoney(grandTotal)}
                  </div>
                  <div className="text-[11px] text-[#64748b] mt-1">Payment Method: NEFT / RTGS / Corporate Wire</div>
                  {initialInvoice?.status === 'Paid' ? (
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded border border-emerald-200 bg-[#ecfdf5] text-[#065f46] font-bold uppercase tracking-wider text-[11px]">
                      PAID &amp; SETTLED IN FULL
                    </div>
                  ) : (
                    <div className="text-[11px] font-medium text-[#92400e]">Status: Pending Transfer</div>
                  )}
                </div>
              </div>

              <div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#0f172a] text-[#0f172a] font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-2.5">Description</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right">Unit Rate</th>
                      <th className="py-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {items.map((item, index) => (
                      <tr key={index} className="text-[#0f172a]">
                        <td className="py-3 font-medium">{item.description}</td>
                        <td className="py-3 text-center font-mono">{item.quantity}</td>
                        <td className="py-3 text-right font-mono">{formatMoney(item.rate)}</td>
                        <td className="py-3 text-right font-mono font-bold">{formatMoney(item.quantity * item.rate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-200">
                <div className="w-72 space-y-2 text-xs">
                  <div className="flex justify-between text-[#475569]">
                    <span>Taxable Subtotal:</span>
                    <span className="font-mono font-semibold text-[#0f172a]">{formatMoney(subTotal)}</span>
                  </div>

                  {gstRate > 0 ? (
                    <>
                      <div className="flex justify-between text-[#475569]">
                        <span>CGST (9%):</span>
                        <span className="font-mono text-[#0f172a]">{formatMoney(gstAmount / 2)}</span>
                      </div>
                      <div className="flex justify-between text-[#475569]">
                        <span>SGST / UTGST (9%):</span>
                        <span className="font-mono text-[#0f172a]">{formatMoney(gstAmount / 2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-[#475569]">
                      <span>Export / Zero-Rated GST (0%):</span>
                      <span className="font-mono text-[#0f172a]">{formatMoney(0)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm font-bold border-t-2 border-[#0f172a] pt-2 text-[#0f172a]">
                    <span>Grand Total:</span>
                    <span className="font-mono text-[#0f172a] text-base">{formatMoney(grandTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200 text-xs">
                <div className="p-3 bg-[#f8fafc] rounded-xl border border-slate-200 space-y-1">
                  <div className="font-bold text-[#0f172a] uppercase text-[10px] tracking-wide">
                    Bank Settlement Credentials
                  </div>
                  <div className="text-[#475569]">Account: <strong className="text-[#0f172a]">Astrivix Corp.</strong></div>
                  <div className="text-[#475569]">Bank: <strong className="text-[#0f172a]">ICICI Bank, Infopark Branch</strong></div>
                  <div className="text-[#475569] font-mono">A/C No: <strong className="text-[#0f172a]">412905001928</strong></div>
                  <div className="text-[#475569] font-mono">IFSC Code: <strong className="text-[#0f172a]">ICIC0004129</strong></div>
                  <div className="text-[#475569] font-mono">UPI VPA: <strong className="text-[#0f172a]">astrivix@icici</strong></div>
                </div>

                <div className="flex flex-col justify-between text-right">
                  <div className="text-[11px] text-[#64748b] italic">&ldquo;{notes}&rdquo;</div>
                  <div>
                    <div className="font-serif italic text-base text-[#0f172a] mb-1">Romy Roy &amp; Akshay Kamal</div>
                    <div className="text-[10px] uppercase font-bold text-[#64748b]">Authorized Signatories • Astrivix Corp.</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* EDIT MODE FORM */
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Select Existing Client or Enter New:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_CLIENTS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectClient(c.name)}
                      className={`p-2.5 rounded-xl text-left border transition text-xs cursor-pointer ${
                        clientName === c.name
                          ? 'bg-[#0f172a] border-[#0f172a] text-white'
                          : 'bg-[#f8fafc] border-slate-200 text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]'
                      }`}
                    >
                      <div className="font-semibold truncate">{c.name}</div>
                      <div className={`text-[10px] truncate ${clientName === c.name ? 'text-slate-300' : 'text-[#64748b]'}`}>
                        {c.currency} • {c.contact}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-[#f8fafc] p-4 rounded-2xl border border-slate-200/80 text-xs">
                <div>
                  <label className="block text-[#64748b] mb-1">Invoice ID</label>
                  <input
                    type="text"
                    value={invoiceId}
                    onChange={(e) => setInvoiceId(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] font-mono text-xs focus:outline-none focus:border-[#0f172a]"
                  />
                </div>

                <div>
                  <label className="block text-[#64748b] mb-1">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => {
                      const val = e.target.value as 'INR' | 'USD';
                      setCurrency(val);
                      if (val === 'USD') setGstRate(0);
                      else setGstRate(18);
                    }}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                  >
                    <option value="INR">INR (₹) - Domestic</option>
                    <option value="USD">USD ($) - International</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#64748b] mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                  />
                </div>

                <div>
                  <label className="block text-[#64748b] mb-1">Payment Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] text-xs focus:outline-none focus:border-[#0f172a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-[#64748b] mb-1">Client Business Name</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                  />
                </div>

                <div>
                  <label className="block text-[#64748b] mb-1">Contact Email</label>
                  <input
                    type="text"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                  />
                </div>

                <div>
                  <label className="block text-[#64748b] mb-1">Client GSTIN / Tax ID</label>
                  <input
                    type="text"
                    value={clientGstin}
                    onChange={(e) => setClientGstin(e.target.value)}
                    placeholder="32AABCD1029F1Z8"
                    className="w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-[#0f172a] font-mono focus:outline-none focus:border-[#0f172a]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0f172a]">Deliverables &amp; Billable Items:</span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-xs text-[#0f172a] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Line Item
                  </button>
                </div>

                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2.5 items-center p-3 rounded-xl bg-[#f8fafc] border border-slate-200/80 text-xs"
                    >
                      <div className="col-span-6">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                          placeholder="Service description"
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdateItem(item.id, 'quantity', Number(e.target.value))}
                          placeholder="Qty"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] text-center font-mono focus:outline-none focus:border-[#0f172a]"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          value={item.rate}
                          onChange={(e) => handleUpdateItem(item.id, 'rate', Number(e.target.value))}
                          placeholder="Unit rate"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[#0f172a] text-right font-mono focus:outline-none focus:border-[#0f172a]"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 rounded-lg text-[#64748b] hover:text-[#9f1239] transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 text-xs">
                <div>
                  <label className="block text-[#64748b] mb-1">GST Application</label>
                  <select
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#f8fafc] border border-slate-200 rounded-lg text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
                  >
                    <option value={18}>18% GST (CGST 9% + SGST 9%) - Domestic</option>
                    <option value={0}>0% GST (Zero-Rated / Export / SEZ)</option>
                  </select>
                  <p className="text-[10px] text-[#64748b] mt-1">Automatic CGST/SGST split applied on tax invoice.</p>
                </div>

                <div className="p-4 rounded-xl bg-[#f8fafc] border border-slate-200 text-right space-y-1">
                  <div className="text-[#475569] text-xs">Subtotal: <strong className="text-[#0f172a] font-mono">{formatMoney(subTotal)}</strong></div>
                  <div className="text-[#475569] text-xs">GST ({gstRate}%): <strong className="text-[#0f172a] font-mono">{formatMoney(gstAmount)}</strong></div>
                  <div className="text-sm font-bold text-[#0f172a] pt-1 border-t border-slate-200">
                    Grand Total: <span className="text-[#065f46] font-mono">{formatMoney(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200/80 bg-[#f8fafc] print:hidden">
          <div className="text-xs text-[#64748b]">
            {previewMode ? 'Ready for printing or PDF export' : 'Review live tax calculation before saving'}
          </div>

          <div className="flex items-center gap-2.5">
            {previewMode && (
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-full bg-white hover:bg-[#f1f5f9] border border-slate-200 text-[#0f172a] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save as PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleSave()}
              className="btn-black-pill text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
