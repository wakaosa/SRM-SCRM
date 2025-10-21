import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';

export const getAllRFQs = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (status) {
      where.status = status;
    }

    const [rfqs, total] = await Promise.all([
      prisma.rFQ.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: {
              name: true,
              email: true
            }
          },
          items: true,
          responses: {
            include: {
              supplier: {
                select: {
                  code: true,
                  name: true
                }
              }
            }
          }
        }
      }),
      prisma.rFQ.count({ where })
    ]);

    res.json({
      success: true,
      data: rfqs,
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
      error: 'RFQ情報の取得に失敗しました'
    });
  }
};

export const getRFQById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const rfq = await prisma.rFQ.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            name: true,
            email: true
          }
        },
        items: true,
        responses: {
          include: {
            supplier: {
              select: {
                code: true,
                name: true,
                email: true
              }
            },
            items: true
          }
        }
      }
    });

    if (!rfq) {
      return res.status(404).json({
        success: false,
        error: 'RFQが見つかりません'
      });
    }

    res.json({
      success: true,
      data: rfq
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'RFQ情報の取得に失敗しました'
    });
  }
};

export const createRFQ = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, responseDeadline, items } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '認証が必要です'
      });
    }

    // Generate RFQ number
    const count = await prisma.rFQ.count();
    const rfqNumber = `RFQ-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const rfq = await prisma.rFQ.create({
      data: {
        rfqNumber,
        title,
        description,
        responseDeadline: new Date(responseDeadline),
        status: 'DRAFT',
        createdById: userId,
        items: {
          create: items.map((item: any, index: number) => ({
            itemNumber: index + 1,
            ...item
          }))
        }
      },
      include: {
        items: true
      }
    });

    res.status(201).json({
      success: true,
      data: rfq,
      message: 'RFQを作成しました'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'RFQの作成に失敗しました'
    });
  }
};

export const updateRFQStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const rfq = await prisma.rFQ.update({
      where: { id },
      data: { status },
      include: {
        items: true,
        responses: true
      }
    });

    res.json({
      success: true,
      data: rfq,
      message: 'RFQステータスを更新しました'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'RFQステータスの更新に失敗しました'
    });
  }
};

export const createRFQResponse = async (req: AuthRequest, res: Response) => {
  try {
    const { rfqId, supplierId, totalAmount, currency, notes, items } = req.body;

    const response = await prisma.rFQResponse.create({
      data: {
        rfqId,
        supplierId,
        totalAmount,
        currency,
        notes,
        status: 'SUBMITTED',
        items: {
          create: items
        }
      },
      include: {
        supplier: true,
        items: true
      }
    });

    res.status(201).json({
      success: true,
      data: response,
      message: 'RFQ回答を登録しました'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'RFQ回答の登録に失敗しました'
    });
  }
};
