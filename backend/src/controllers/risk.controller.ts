import { Request, Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';

export const getAllRiskAssessments = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, supplierId, riskLevel } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};

    if (supplierId) {
      where.supplierId = supplierId as string;
    }

    if (riskLevel) {
      where.overallRiskLevel = riskLevel;
    }

    const [assessments, total] = await Promise.all([
      prisma.riskAssessment.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { assessmentDate: 'desc' },
        include: {
          supplier: {
            select: {
              id: true,
              code: true,
              name: true,
              category: true
            }
          },
          assessedBy: {
            select: {
              name: true,
              email: true
            }
          }
        }
      }),
      prisma.riskAssessment.count({ where })
    ]);

    res.json({
      success: true,
      data: assessments,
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
      error: 'リスク評価情報の取得に失敗しました'
    });
  }
};

export const createRiskAssessment = async (req: AuthRequest, res: Response) => {
  try {
    const assessmentData = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '認証が必要です'
      });
    }

    // Calculate overall risk level
    const riskScores = [
      assessmentData.financialRisk,
      assessmentData.operationalRisk,
      assessmentData.complianceRisk,
      assessmentData.geographicalRisk,
      assessmentData.cyberSecurityRisk
    ];

    const avgRisk = riskScores.reduce((a, b) => a + b, 0) / riskScores.length;

    let overallRiskLevel;
    if (avgRisk >= 4) overallRiskLevel = 'LOW';
    else if (avgRisk >= 3) overallRiskLevel = 'MEDIUM';
    else if (avgRisk >= 2) overallRiskLevel = 'HIGH';
    else overallRiskLevel = 'CRITICAL';

    const assessment = await prisma.riskAssessment.create({
      data: {
        ...assessmentData,
        overallRiskLevel,
        assessedById: userId,
        assessmentDate: new Date()
      },
      include: {
        supplier: true,
        assessedBy: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: assessment,
      message: 'リスク評価を作成しました'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'リスク評価の作成に失敗しました'
    });
  }
};

export const getRiskDashboard = async (_req: AuthRequest, res: Response) => {
  try {
    // Get risk level distribution
    const riskDistribution = await prisma.riskAssessment.groupBy({
      by: ['overallRiskLevel'],
      _count: true,
      orderBy: {
        overallRiskLevel: 'asc'
      }
    });

    // Get recent high-risk assessments
    const highRiskAssessments = await prisma.riskAssessment.findMany({
      where: {
        overallRiskLevel: {
          in: ['HIGH', 'CRITICAL']
        }
      },
      take: 10,
      orderBy: { assessmentDate: 'desc' },
      include: {
        supplier: {
          select: {
            code: true,
            name: true,
            category: true
          }
        }
      }
    });

    // Get suppliers needing risk review
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const suppliersNeedingReview = await prisma.supplier.findMany({
      where: {
        OR: [
          {
            riskAssessments: {
              none: {}
            }
          },
          {
            riskAssessments: {
              every: {
                assessmentDate: {
                  lt: thirtyDaysAgo
                }
              }
            }
          }
        ],
        status: 'ACTIVE'
      },
      take: 10,
      select: {
        id: true,
        code: true,
        name: true,
        category: true,
        riskAssessments: {
          orderBy: {
            assessmentDate: 'desc'
          },
          take: 1
        }
      }
    });

    res.json({
      success: true,
      data: {
        riskDistribution,
        highRiskAssessments,
        suppliersNeedingReview
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'リスクダッシュボード情報の取得に失敗しました'
    });
  }
};

export const someRiskHandler = async (_req: Request, res: Response) => {
  try {
    // TODO: implement actual logic. Return a safe default for now to avoid build errors.
    const result = { success: true, data: null };
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};
