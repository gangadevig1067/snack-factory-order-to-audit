import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { orderId, action } = await req.json();
  const order = await prisma.salesOrder.findUnique({ where: { id: orderId }, include: { customer: true, invoice: true } });
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  if (action === 'APPROVE_AND_INVOICE') {
    const taxableValue = Number(order.quantity) * Number(order.unitPrice);
    const isTamilNadu = order.customer.state === 'Tamil Nadu';
    const cgst = isTamilNadu ? Number((taxableValue * 0.025).toFixed(2)) : 0;
    const sgst = isTamilNadu ? Number((taxableValue * 0.025).toFixed(2)) : 0;
    const igst = !isTamilNadu ? Number((taxableValue * 0.05).toFixed(2)) : 0;
    const totalAmount = Number((taxableValue + cgst + sgst + igst).toFixed(2));
    const invoice = await prisma.invoice.create({
      data: { invoiceNumber: `INV-26-${Math.floor(1000 + Math.random() * 9000)}`, orderId: order.id, taxableValue, cgst, sgst, igst, totalAmount },
    });
    await prisma.salesOrder.update({ where: { id: order.id }, data: { status: 'INVOICED' } });
    return NextResponse.json(invoice);
  }

  if (action === 'DISPATCH' && order.invoice) {
    await prisma.invoice.update({ where: { id: order.invoice.id }, data: { dispatched: true } });
    await prisma.salesOrder.update({ where: { id: order.id }, data: { status: 'DISPATCHED' } });
    await prisma.stockLedger.create({
      data: { itemId: order.productId, movementType: 'DISPATCH', referenceType: 'INVOICE', referenceId: order.invoice.invoiceNumber, qtyOut: order.quantity, unitRate: Number(order.unitPrice) },
    });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
