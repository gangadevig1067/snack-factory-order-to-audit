'use client';
import React, { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function App() {
  const [role, setRole] = useState('PRODUCTION');
  const [data, setData] = useState<any>(null);
  const [pQty, setPQty] = useState('60');
  const [pRate, setPRate] = useState('45');
  const [flour, setFlour] = useState('40');
  const [oil, setOil] = useState('10.5');
  const [spice, setSpice] = useState('1.2');
  const [out, setOut] = useState('188');
  const [dmg, setDmg] = useState('6');
  const [ctn, setCtn] = useState('9');
  const [lab, setLab] = useState('1200');
  const [util, setUtil] = useState('600');
  const [sman, setSman] = useState('Salesman A');
  const [cust, setCust] = useState('cust-retailer-a');
  const [oQty, setOQty] = useState('150');
  const [pay, setPay] = useState('4000');

  const load = async () => setData(await (await fetch('/api/state')).json());
  useEffect(() => { load(); }, []);
  if (!data) return <div className="p-8">Loading...</div>;

  const fg = data.inventory.find((i: any) => i.sku === 'FG-MURUKKU-200');
  const rmFlour = data.inventory.find((i: any) => i.sku === 'RM-FLOUR');

  const post = async (url: string, body: any) => {
    await fetch(url, { method: 'POST', body: JSON.stringify(body) });
    load();
  };

  const pdf = (o: any) => {
    const doc = new jsPDF(), inv = o.invoice;
    doc.text(`TAX INVOICE: ${inv.invoiceNumber} | ${o.customer.name} (${o.customer.state})`, 14, 20);
    autoTable(doc, {
      startY: 30,
      head: [['Item', 'Qty', 'Taxable', 'CGST', 'SGST', 'IGST', 'Total']],
      body: [['Murukku 200g', o.quantity, inv.taxableValue, inv.cgst, inv.sgst, inv.igst, inv.totalAmount]],
    });
    doc.save(`${inv.invoiceNumber}.pdf`);
  };

  const excel = (rows: any[], name: string) => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Data');
    XLSX.writeFile(wb, `${name}.xlsx`);
  };

  const dueTotal = data.orders.reduce((s: number, o: any) => {
    if (!o.invoice) return s;
    const paid = o.invoice.payments.reduce((a: number, p: any) => a + Number(p.amount), 0);
    return s + (Number(o.invoice.totalAmount) - paid);
  }, 0);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white p-4 flex flex-wrap justify-between items-center gap-2">
        <div className="font-bold">Madurai Snacks ERP - Order-to-Audit</div>
        <div className="flex gap-2">
          {['SALESMAN', 'PRODUCTION', 'ADMIN', 'AUDITOR', 'OWNER'].map((r) => (
            <button key={r} onClick={() => setRole(r)} className={`px-3 py-1 rounded text-xs font-bold ${role === r ? 'bg-amber-500 text-black' : 'bg-slate-700'}`}>{r}</button>
          ))}
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {data.inventory.map((i: any) => (
            <div key={i.id} className="bg-white p-3 rounded border">
              <div className="text-xs text-slate-500">{i.name}</div>
              <div className="font-bold">{i.balance} {i.unit}</div>
            </div>
          ))}
        </div>
        {role === 'SALESMAN' && (
          <div className="max-w-sm mx-auto bg-white p-5 rounded-2xl border-2 border-slate-800 space-y-3">
            <h2 className="font-bold">Mobile Field Order</h2>
            <select value={sman} onChange={(e) => setSman(e.target.value)} className="w-full border p-2 rounded text-sm">
              <option>Salesman A</option><option>Salesman B</option>
            </select>
            <select value={cust} onChange={(e) => setCust(e.target.value)} className="w-full border p-2 rounded text-sm">
              {data.customers.map((c: any) => <option key={c.id} value={c.id}>{c.name} ({c.state})</option>)}
            </select>
            <input type="number" value={oQty} onChange={(e) => setOQty(e.target.value)} className="w-full border p-2 rounded text-sm" />
            <button onClick={() => post('/api/orders', { salesman: sman, customerId: cust, productId: fg.id, quantity: oQty, unitPrice: 50 })} className="w-full bg-amber-500 font-bold py-2 rounded text-sm">Submit Order</button>
          </div>
        )}
        {role === 'PRODUCTION' && (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded border space-y-2 text-sm">
              <h2 className="font-bold">1. Purchase Flour</h2>
              <input type="number" value={pQty} onChange={(e) => setPQty(e.target.value)} className="w-full border p-2 rounded" />
              <input type="number" value={pRate} onChange={(e) => setPRate(e.target.value)} className="w-full border p-2 rounded" />
              <button onClick={() => post('/api/purchase', { itemId: rmFlour.id, quantity: pQty, unitRate: pRate })} className="bg-slate-900 text-white px-4 py-2 rounded">Add Purchase</button>
            </div>
            <div className="bg-white p-4 rounded border space-y-2 text-sm">
              <h2 className="font-bold">2. Production Run (Murukku 200g)</h2>
              <div className="grid grid-cols-3 gap-2">
                <input value={flour} onChange={(e) => setFlour(e.target.value)} className="border p-1.5 rounded" />
                <input value={oil} onChange={(e) => setOil(e.target.value)} className="border p-1.5 rounded" />
                <input value={spice} onChange={(e) => setSpice(e.target.value)} className="border p-1.5 rounded" />
                <input value={out} onChange={(e) => setOut(e.target.value)} className="border p-1.5 rounded" />
                <input value={dmg} onChange={(e) => setDmg(e.target.value)} className="border p-1.5 rounded" />
                <input value={ctn} onChange={(e) => setCtn(e.target.value)} className="border p-1.5 rounded" />
                <input value={lab} onChange={(e) => setLab(e.target.value)} className="border p-1.5 rounded" />
                <input value={util} onChange={(e) => setUtil(e.target.value)} className="border p-1.5 rounded" />
              </div>
              <button onClick={() => post('/api/production', { productId: fg.id, flourUsed: flour, oilUsed: oil, spiceUsed: spice, actualOutput: out, damagedPouches: dmg, cartonsUsed: ctn, labourCost: lab, utilityCost: util })} className="w-full bg-emerald-600 text-white py-2 rounded font-bold">Complete Production Run</button>
            </div>
            {data.runs.map((r: any) => (
              <div key={r.id} className="md:col-span-2 bg-amber-50 border border-amber-300 p-3 rounded text-sm flex justify-between">
                <span><b>Output: {r.actualOutput}/{r.expectedOutput}</b> | {r.notes}</span>
                <b>Batch: Rs.{r.totalBatchCost} (Rs.{r.costPerPacket}/pkt)</b>
              </div>
            ))}
          </div>
        )}
        {role === 'ADMIN' && (
          <div className="bg-white p-4 rounded border space-y-3">
            <h2 className="font-bold">Orders, GST Invoices & Payments</h2>
            {data.orders.map((o: any) => {
              const short = o.quantity - fg.balance;
              const paid = o.invoice ? o.invoice.payments.reduce((a: number, p: any) => a + Number(p.amount), 0) : 0;
              const due = o.invoice ? Number(o.invoice.totalAmount) - paid : 0;
              return (
                <div key={o.id} className="p-3 border rounded bg-slate-50 text-sm space-y-2">
                  <div className="flex justify-between"><b>{o.customer.name} ({o.customer.state}) - {o.quantity} pkts</b><span>{o.status}</span></div>
                  {o.status === 'SUBMITTED' && short > 0 && <div className="text-red-700 font-bold text-xs">INSUFFICIENT STOCK: Shortage of {short} packets</div>}
                  {o.status === 'SUBMITTED' && short <= 0 && <button onClick={() => post('/api/invoice', { orderId: o.id, action: 'APPROVE_AND_INVOICE' })} className="bg-blue-600 text-white px-3 py-1 rounded text-xs">Approve & Invoice</button>}
                  {o.invoice && (
                    <div className="flex flex-wrap gap-2 items-center text-xs">
                      <span>{o.invoice.invoiceNumber}: Taxable Rs.{o.invoice.taxableValue} | CGST Rs.{o.invoice.cgst} | SGST Rs.{o.invoice.sgst} | IGST Rs.{o.invoice.igst} | Total Rs.{o.invoice.totalAmount}</span>
                      <button onClick={() => pdf(o)} className="bg-slate-800 text-white px-2 py-1 rounded">PDF</button>
                      {!o.invoice.dispatched && <button onClick={() => post('/api/invoice', { orderId: o.id, action: 'DISPATCH' })} className="bg-emerald-600 text-white px-2 py-1 rounded">Dispatch</button>}
                      {due > 0 && <><input value={pay} onChange={(e) => setPay(e.target.value)} className="border px-2 py-1 w-20" /><button onClick={() => post('/api/payment', { invoiceId: o.invoice.id, amount: pay })} className="bg-amber-500 px-2 py-1 rounded font-bold">Pay (Due Rs.{due})</button></>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {role === 'AUDITOR' && (
          <div className="bg-white p-4 rounded border space-y-3 text-xs">
            <div className="flex gap-2">
              <button onClick={() => excel(data.ledger.map((l: any) => ({ Item: l.item.name, Type: l.movementType, Ref: l.referenceId, In: l.qtyIn, Out: l.qtyOut, Rate: l.unitRate })), 'Stock_Ledger')} className="bg-emerald-700 text-white px-3 py-1.5 rounded font-bold">Export Stock Ledger (Excel)</button>
              <button onClick={() => excel(data.orders.filter((o: any) => o.invoice).map((o: any) => ({ Invoice: o.invoice.invoiceNumber, Customer: o.customer.name, GSTIN: o.customer.gstin, Taxable: o.invoice.taxableValue, CGST: o.invoice.cgst, SGST: o.invoice.sgst, IGST: o.invoice.igst, Total: o.invoice.totalAmount })), 'GSTR1_Register')} className="bg-blue-700 text-white px-3 py-1.5 rounded font-bold">Export GSTR-1 (Excel)</button>
            </div>
            <table className="w-full border text-left">
              <thead className="bg-slate-100"><tr><th className="p-2">Item</th><th className="p-2">Type</th><th className="p-2">Ref</th><th className="p-2">In</th><th className="p-2">Out</th><th className="p-2">Rate</th></tr></thead>
              <tbody>{data.ledger.map((l: any) => <tr key={l.id} className="border-t"><td className="p-2">{l.item.name}</td><td className="p-2">{l.movementType}</td><td className="p-2">{l.referenceId}</td><td className="p-2">{Number(l.qtyIn) || '-'}</td><td className="p-2">{Number(l.qtyOut) || '-'}</td><td className="p-2">Rs.{l.unitRate}</td></tr>)}</tbody>
            </table>
          </div>
        )}
        {role === 'OWNER' && (
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded border"><div className="text-xs text-slate-500">Cost / Packet</div><div className="text-2xl font-bold text-emerald-700">Rs.{data.runs[0]?.costPerPacket || '30.00'}</div></div>
            <div className="bg-white p-4 rounded border"><div className="text-xs text-slate-500">Receivables</div><div className="text-2xl font-bold text-amber-700">Rs.{dueTotal}</div></div>
            <div className="bg-white p-4 rounded border"><div className="text-xs text-slate-500">Variance Alert</div><div className="text-sm font-bold text-red-700">{data.runs[0]?.notes || 'None'}</div></div>
          </div>
        )}
      </main>
    </div>
  );
}
