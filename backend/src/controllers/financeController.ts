import { Request, Response } from 'express';
import prisma from '../utils/db';

export const getFinanceMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Gross sales from completed orders
    const orders = await prisma.order.findMany({
      where: {
        status: { not: 'Cancelled' },
        isDraft: false
      }
    });

    const grossSales = orders.reduce((sum, o) => sum + Number(o.total), 0);

    // 2. Gateway fees (Stripe simulates 3.6% + $3.00 MXN / $0.30 USD per transaction)
    const totalTransactions = orders.length;
    const gatewayFees = orders.reduce((sum, o) => sum + (Number(o.total) * 0.036 + 0.30), 0);

    // 3. Tax Retained (16% VAT)
    const taxRetained = grossSales * 0.16;

    // 4. Payouts and Software Costs logged
    const logs = await prisma.financeLog.findMany({
      orderBy: { createdAt: 'desc' }
    });

    const totalPayouts = logs
      .filter(l => l.type === 'PAYOUT')
      .reduce((sum, l) => sum + Number(l.amount), 0);

    const totalCosts = logs
      .filter(l => l.type === 'SOFTWARE_COST')
      .reduce((sum, l) => sum + Number(l.amount), 0);

    // 5. Net Profit (Gross - Gateway Fees - Software Costs - Taxes)
    const netProfit = grossSales - gatewayFees - totalCosts;

    res.json({
      summary: {
        grossSales: parseFloat(grossSales.toFixed(2)),
        gatewayFees: parseFloat(gatewayFees.toFixed(2)),
        taxRetained: parseFloat(taxRetained.toFixed(2)),
        totalPayouts: parseFloat(totalPayouts.toFixed(2)),
        totalCosts: parseFloat(totalCosts.toFixed(2)),
        netProfit: parseFloat(netProfit.toFixed(2))
      },
      logs
    });
  } catch (error) {
    console.error('Error fetching finance metrics:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const logPayout = async (req: Request, res: Response): Promise<void> => {
  try {
    const { amount, description } = req.body;
    if (!amount || Number(amount) <= 0) {
      res.status(400).json({ error: 'Monto de transferencia inválido.' });
      return;
    }

    const log = await prisma.financeLog.create({
      data: {
        type: 'PAYOUT',
        amount: Number(amount),
        description: description || 'Retiro a cuenta de banco'
      }
    });
    res.status(201).json(log);
  } catch (error) {
    console.error('Error logging payout:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const logCost = async (req: Request, res: Response): Promise<void> => {
  try {
    const { amount, description } = req.body;
    if (!amount || Number(amount) <= 0 || !description) {
      res.status(400).json({ error: 'Monto y descripción obligatorios para registrar costos.' });
      return;
    }

    const log = await prisma.financeLog.create({
      data: {
        type: 'SOFTWARE_COST',
        amount: Number(amount),
        description: description
      }
    });
    res.status(201).json(log);
  } catch (error) {
    console.error('Error logging cost:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
