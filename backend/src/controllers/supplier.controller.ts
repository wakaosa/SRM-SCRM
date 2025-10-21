import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';

export const getAllSuppliers = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, category, status, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { code: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [suppliers, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          contacts: {
            where: { isPrimary: true },
            take: 1
          },
          _count: {
            select: {
              riskAssessments: true,
              purchaseOrders: true
            }
          }
        }
      }),
      prisma.supplier.count({ where })
    ]);

    res.json({
      success: true,
      data: suppliers,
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
      error: 'サプライヤー情報の取得に失敗しました'
    });
  }
};

export const getSupplierById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: {
        contacts: true,
        certifications: {
          orderBy: { expiryDate: 'asc' }
        },
        riskAssessments: {
          orderBy: { assessmentDate: 'desc' },
          take: 5,
          include: {
            assessedBy: {
              select: { name: true, email: true }
            }
          }
        },
        contracts: {
          orderBy: { endDate: 'desc' }
        },
        performanceRecords: {
          orderBy: { recordDate: 'desc' },
          take: 12
        }
      }
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        error: 'サプライヤーが見つかりません'
      });
    }

    res.json({
      success: true,
      data: supplier
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'サプライヤー情報の取得に失敗しました'
    });
  }
};

export const createSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const supplierData = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '認証が必要です'
      });
    }

    const supplier = await prisma.supplier.create({
      data: {
        ...supplierData,
        createdById: userId
      },
      include: {
        contacts: true
      }
    });

    res.status(201).json({
      success: true,
      data: supplier,
      message: 'サプライヤーを登録しました'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'サプライヤーの登録に失敗しました'
    });
  }
};

export const updateSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const supplier = await prisma.supplier.update({
      where: { id },
      data: updateData,
      include: {
        contacts: true
      }
    });

    res.json({
      success: true,
      data: supplier,
      message: 'サプライヤー情報を更新しました'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'サプライヤー情報の更新に失敗しました'
    });
  }
};

export const deleteSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.supplier.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'サプライヤーを削除しました'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'サプライヤーの削除に失敗しました'
    });
  }
};

export const getSupplierPerformance = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

    const where: any = { supplierId: id };

    if (startDate || endDate) {
      where.recordDate = {};
      if (startDate) where.recordDate.gte = new Date(startDate as string);
      if (endDate) where.recordDate.lte = new Date(endDate as string);
    }

    const performanceRecords = await prisma.performanceRecord.findMany({
      where,
      orderBy: { recordDate: 'asc' }
    });

    // Calculate averages
    const avgScores = performanceRecords.reduce(
      (acc, record) => ({
        quality: acc.quality + Number(record.qualityScore),
        delivery: acc.delivery + Number(record.deliveryScore),
        price: acc.price + Number(record.priceScore),
        response: acc.response + Number(record.responseScore)
      }),
      { quality: 0, delivery: 0, price: 0, response: 0 }
    );

    const count = performanceRecords.length;
    const averages = count > 0 ? {
      quality: (avgScores.quality / count).toFixed(2),
      delivery: (avgScores.delivery / count).toFixed(2),
      price: (avgScores.price / count).toFixed(2),
      response: (avgScores.response / count).toFixed(2)
    } : null;

    res.json({
      success: true,
      data: {
        records: performanceRecords,
        averages
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'パフォーマンス情報の取得に失敗しました'
    });
  }
};
