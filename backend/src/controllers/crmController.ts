import { Request, Response } from 'express';
import prisma from '../utils/db';

export const getCustomers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search } = req.query;

    const whereClause: any = {
      role: 'CUSTOMER'
    };

    if (search) {
      whereClause.OR = [
        { email: { contains: String(search), mode: 'insensitive' } },
        { fullName: { contains: String(search), mode: 'insensitive' } },
        { tags: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      include: {
        orders: {
          where: { status: { not: 'Cancelled' } }
        }
      }
    });

    const customers = users.map(u => {
      const totalSpent = u.orders.reduce((sum, o) => sum + Number(o.total), 0);
      const ordersCount = u.orders.length;
      return {
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        tags: u.tags || '',
        notes: u.notes || '',
        shippingAddress: u.shippingAddress || '',
        totalSpent: parseFloat(totalSpent.toFixed(2)),
        ordersCount
      };
    });

    // Sort by total spent (LTV) descending by default
    customers.sort((a, b) => b.totalSpent - a.totalSpent);

    res.json(customers);
  } catch (error) {
    console.error('Error fetching CRM customers:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateCustomerCRM = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { tags, notes } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        tags: tags !== undefined ? tags : undefined,
        notes: notes !== undefined ? notes : undefined
      }
    });

    res.json({
      id: updatedUser.id,
      email: updatedUser.email,
      fullName: updatedUser.fullName,
      tags: updatedUser.tags || '',
      notes: updatedUser.notes || ''
    });
  } catch (error) {
    console.error('Error updating customer CRM info:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
