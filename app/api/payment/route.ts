import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { invoiceId, amount, mode } = await req.json();
  const payment = await prisma.payment.create({ data: { invoiceId, amount: Number(amount), mode: mode || 'UPI/Bank' } });
  return NextResponse.json(payment);
}
