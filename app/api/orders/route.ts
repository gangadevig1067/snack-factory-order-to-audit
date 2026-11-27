import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { salesman, customerId, productId, quantity, unitPrice } = await req.json();
  const order = await prisma.salesOrder.create({
    data: { salesman, customerId, productId, quantity: Number(quantity), unitPrice: Number(unitPrice), status: 'SUBMITTED' },
  });
  return NextResponse.json(order);
}
