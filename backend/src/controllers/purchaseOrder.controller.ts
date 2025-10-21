import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';

export const getAllPurchaseOrders = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status, supplierId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (supplierId) {
      where.supplierId = supplierId as string;
    }

    const [orders, total] = await Promise.all([
      prisma.purchaseOrder.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          supplier: {
            select: {
              code: true,
              name: true
            }
          },
          createdBy: {
            select: {
              name: true,
              email: true
            }
          },
          items: true,
          deliveries: true
        }
      }),
      prisma.purchaseOrder.count({ where })
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '発注情報の取得に失敗しました'
    });
  }
};

export const getPurchaseOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const order = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: {
          include: {
            contacts: {
              where: { isPrimary: true }
            }
          }
        },
        createdBy: {
          select: {
            name: true,
            email: true
          }
        },
        items: true,
        deliveries: {
          orderBy: { scheduledDate: 'asc' }
        }
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: '発注情報が見つかりません'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '発注情報の取得に失敗しました'
    });
  }
};

export const createPurchaseOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { supplierId, requiredDate, items, notes, currency } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '認証が必要です'
      });
    }

    // Generate PO number
    const count = await prisma.purchaseOrder.count();
    const poNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

    // Calculate total amount
    const totalAmount = items.reduce((sum: number, item: any) => {
      return sum + (Number(item.quantity) * Number(item.unitPrice));
    }, 0);

    const order = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId,
        requiredDate: new Date(requiredDate),
        totalAmount,
        currency: currency || 'JPY',
        notes,
        status: 'DRAFT',
        createdById: userId,
        items: {
          create: items.map((item: any, index: number) => ({
            itemNumber: index + 1,
            partNumber: item.partNumber,
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            amount: Number(item.quantity) * Number(item.unitPrice)
          }))
        }
      },
      include: {
        supplier: true,
        items: true
      }
    });

    res.status(201).json({
      success: true,
      data: order,
      message: '発注を作成しました'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: '発注の作成に失敗しました'
    });
  }
};

export const updatePurchaseOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await prisma.purchaseOrder.update({
      where: { id },
      data: { status },
      include: {
        supplier: true,
        items: true
      }
    });

    res.json({
      success: true,
      data: order,
      message: '発注ステータスを更新しました'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '発注ステータスの更新に失敗しました'
    });
  }
};

export const createDelivery = async (req: AuthRequest, res: Response) => {
  try {
    const { poId, scheduledDate, quantity } = req.body;

    // Generate delivery number
    const count = await prisma.delivery.count();
    const deliveryNumber = `DLV-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;

    const delivery = await prisma.delivery.create({
      data: {
        poId,
        deliveryNumber,
        scheduledDate: new Date(scheduledDate),
        quantity,
        status: 'SCHEDULED'
      }
    });

    res.status(201).json({
      success: true,
      data: delivery,
      message: '納品予定を作成しました'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: '納品予定の作成に失敗しました'
    });
  }
};

export const updateDelivery = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const delivery = await prisma.delivery.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      data: delivery,
      message: '納品情報を更新しました'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '納品情報の更新に失敗しました'
    });
  }
};
