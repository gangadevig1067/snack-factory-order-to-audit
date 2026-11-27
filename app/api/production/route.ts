import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  const { productId, flourUsed, oilUsed, spiceUsed, actualOutput, damagedPouches, cartonsUsed, labourCost, utilityCost } = await req.json();
  const items = await prisma.item.findMany({ include: { ledger: true } });
  const findItem = (sku: string) => items.find((i) => i.sku === sku)!;
  const flour = findItem('RM-FLOUR'), oil = findItem('RM-OIL'), spice = findItem('RM-SPICE'), pouch = findItem('PKG-POUCH'), carton = findItem('PKG-CARTON');

  const calcFifoCost = (item: typeof flour, qtyNeeded: number) => {
    const inLots = item.ledger.filter((l) => Number(l.qtyIn) > 0);
    let alreadyUsed = item.ledger.reduce((sum, l) => sum + Number(l.qtyOut), 0);
    let remainingToCost = qtyNeeded, totalCost = 0;
    for (const lot of inLots) {
      const lotQty = Number(lot.qtyIn), rate = Number(lot.unitRate);
      if (alreadyUsed >= lotQty) { alreadyUsed -= lotQty; continue; }
      const availableInLot = lotQty - alreadyUsed;
      alreadyUsed = 0;
      const take = Math.min(availableInLot, remainingToCost);
      totalCost += take * rate;
      remainingToCost -= take;
      if (remainingToCost <= 0) break;
    }
    return totalCost;
  };

  const totalPouchesUsed = Number(actualOutput) + Number(damagedPouches);
  const matCost = calcFifoCost(flour, Number(flourUsed)) + calcFifoCost(oil, Number(oilUsed)) + calcFifoCost(spice, Number(spiceUsed)) + calcFifoCost(pouch, totalPouchesUsed) + calcFifoCost(carton, Number(cartonsUsed));
  const totalBatchCost = Number((matCost + Number(labourCost) + Number(utilityCost)).toFixed(2));
  const costPerPacket = Number((totalBatchCost / Number(actualOutput)).toFixed(2));
  const oilVariance = (((Number(oilUsed) - 10) / 10) * 100).toFixed(1);
  const yieldVariance = (((Number(actualOutput) - 200) / 200) * 100).toFixed(1);
  const notes = `Oil Variance: ${Number(oilVariance) > 0 ? '+' : ''}${oilVariance}% | Yield Variance: ${Number(yieldVariance) > 0 ? '+' : ''}${yieldVariance}%`;

  const run = await prisma.productionRun.create({
    data: { productId, expectedOutput: 200, actualOutput: Number(actualOutput), damagedPouches: Number(damagedPouches), cartonsUsed: Number(cartonsUsed), labourCost: Number(labourCost), utilityCost: Number(utilityCost), totalBatchCost, costPerPacket, notes },
  });

  await prisma.stockLedger.createMany({
    data: [
      { itemId: flour.id, movementType: 'PROD_ISSUE', referenceType: 'PRODUCTION_RUN', referenceId: run.id, qtyOut: Number(flourUsed), unitRate: 42 },
      { itemId: oil.id, movementType: 'PROD_ISSUE', referenceType: 'PRODUCTION_RUN', referenceId: run.id, qtyOut: Number(oilUsed), unitRate: 140 },
      { itemId: spice.id, movementType: 'PROD_ISSUE', referenceType: 'PRODUCTION_RUN', referenceId: run.id, qtyOut: Number(spiceUsed), unitRate: 200 },
      { itemId: pouch.id, movementType: 'PROD_ISSUE', referenceType: 'PRODUCTION_RUN', referenceId: run.id, qtyOut: totalPouchesUsed, unitRate: 2.5 },
      { itemId: carton.id, movementType: 'PROD_ISSUE', referenceType: 'PRODUCTION_RUN', referenceId: run.id, qtyOut: Number(cartonsUsed), unitRate: 15 },
      { itemId: productId, movementType: 'PROD_OUTPUT', referenceType: 'PRODUCTION_RUN', referenceId: run.id, qtyIn: Number(actualOutput), unitRate: costPerPacket },
    ],
  });
  return NextResponse.json(run);
}
