import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const items = await prisma.item.findMany({
    include: { ledger: true, bomAsParent: { include: { component: true } } },
  });
  const inventory = items.map((item) => {
    const qtyIn = item.ledger.reduce((acc, l) => acc + Number(l.qtyIn), 0);
    const qtyOut = item.ledger.reduce((acc, l) => acc + Number(l.qtyOut), 0);
    return {
      ...item,
      sellingPrice: item.sellingPrice ? Number(item.sellingPrice) : null,
      gstRate: Number(item.gstRate),
      balance: Number((qtyIn - qtyOut).toFixed(3)),
    };
  });
  const customers = await prisma.customer.findMany();
  const orders = await prisma.salesOrder.findMany({
    include: { customer: true, invoice: { include: { payments: true } } },
    orderBy: { date: 'desc' },
  });
  const runs = await prisma.productionRun.findMany({ orderBy: { date: 'desc' } });
  const ledger = await prisma.stockLedger.findMany({ include: { item: true }, orderBy: { date: 'desc' } });
  return NextResponse.json({ inventory, customers, orders, runs, ledger });
}
