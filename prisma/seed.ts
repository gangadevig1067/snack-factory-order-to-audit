import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.payment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.salesOrder.deleteMany();
  await prisma.productionRun.deleteMany();
  await prisma.stockLedger.deleteMany();
  await prisma.bOMItem.deleteMany();
  await prisma.item.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { name: 'Salesman A', email: 'salesA@factory.com', password: '123', role: 'SALESMAN' },
      { name: 'Salesman B', email: 'salesB@factory.com', password: '123', role: 'SALESMAN' },
      { name: 'Factory Admin', email: 'admin@factory.com', password: '123', role: 'ADMIN' },
      { name: 'Floor Supervisor', email: 'prod@factory.com', password: '123', role: 'PRODUCTION' },
      { name: 'External Auditor', email: 'auditor@factory.com', password: '123', role: 'AUDITOR' },
      { name: 'Factory Owner', email: 'owner@factory.com', password: '123', role: 'OWNER' },
    ],
  });

  await prisma.customer.createMany({
    data: [
      { id: 'cust-retailer-a', name: 'Retailer A', type: 'RETAILER', state: 'Tamil Nadu', gstin: '33AABCR1234A1Z5' },
      { id: 'cust-dist-b', name: 'Distributor B', type: 'DISTRIBUTOR', state: 'Karnataka', gstin: '29AABCD5678B1Z2' },
    ],
  });

  const flour = await prisma.item.create({ data: { sku: 'RM-FLOUR', name: 'Flour', category: 'RAW_MATERIAL', unit: 'kg' } });
  const oil = await prisma.item.create({ data: { sku: 'RM-OIL', name: 'Cooking Oil', category: 'RAW_MATERIAL', unit: 'litre' } });
  const spice = await prisma.item.create({ data: { sku: 'RM-SPICE', name: 'Salt and Spice Mix', category: 'RAW_MATERIAL', unit: 'kg' } });
  const pouch = await prisma.item.create({ data: { sku: 'PKG-POUCH', name: '200 g Pouch', category: 'PACKAGING', unit: 'piece' } });
  const carton = await prisma.item.create({ data: { sku: 'PKG-CARTON', name: 'Carton (20 packets)', category: 'PACKAGING', unit: 'piece' } });
  const murukku = await prisma.item.create({
    data: { sku: 'FG-MURUKKU-200', name: 'Murukku 200 g', category: 'FINISHED_GOOD', unit: 'packet', sellingPrice: 50, hsnCode: '19059020', gstRate: 5 },
  });

  await prisma.bOMItem.createMany({
    data: [
      { productId: murukku.id, componentId: flour.id, standardQty: 40, batchYield: 200 },
      { productId: murukku.id, componentId: oil.id, standardQty: 10, batchYield: 200 },
      { productId: murukku.id, componentId: spice.id, standardQty: 1.2, batchYield: 200 },
      { productId: murukku.id, componentId: pouch.id, standardQty: 200, batchYield: 200 },
      { productId: murukku.id, componentId: carton.id, standardQty: 10, batchYield: 200 },
    ],
  });

  await prisma.stockLedger.createMany({
    data: [
      { itemId: flour.id, movementType: 'OPENING', referenceType: 'SEED', referenceId: 'INIT', qtyIn: 100, unitRate: 42 },
      { itemId: oil.id, movementType: 'OPENING', referenceType: 'SEED', referenceId: 'INIT', qtyIn: 30, unitRate: 140 },
      { itemId: spice.id, movementType: 'OPENING', referenceType: 'SEED', referenceId: 'INIT', qtyIn: 5, unitRate: 200 },
      { itemId: pouch.id, movementType: 'OPENING', referenceType: 'SEED', referenceId: 'INIT', qtyIn: 500, unitRate: 2.5 },
      { itemId: carton.id, movementType: 'OPENING', referenceType: 'SEED', referenceId: 'INIT', qtyIn: 30, unitRate: 15 },
      { itemId: murukku.id, movementType: 'OPENING', referenceType: 'SEED', referenceId: 'INIT', qtyIn: 50, unitRate: 30 },
    ],
  });
  console.log('Seed loaded successfully!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
