import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { itemId, quantity, unitRate } = await req.json();
  const entry = await prisma.stockLedger.create({
    data: {
      itemId,
      movementType: 'PURCHASE',
      referenceType: 'PURCHASE',
      referenceId: `PO-${Date.now().toString().slice(-4)}`,
      qtyIn: Number(quantity),
      unitRate: Number(unitRate),
    },
  });
  return NextResponse.json(entry);
}
