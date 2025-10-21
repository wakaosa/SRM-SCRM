import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';

export const getDashboardSummary = async (req: AuthRequest, res: Response) => {
  try {
    // Supplier statistics
    const supplierStats = await prisma.supplier.groupBy({
      by: ['status'],
      _count: true
    });

    const totalSuppliers = await prisma.supplier.count();
    const activeSuppliers = await prisma.supplier.count({
      where: { status: 'ACTIVE' }
    });

    // Purchase order statistics
    const poStats = await prisma.purchaseOrder.groupBy({
      by: ['status'],
      _count: true
    });

    const totalPOs = await prisma.purchaseOrder.count();

    const thisMonthPOs = await prisma.purchaseOrder.count({
      where: {
        orderDate: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    });

    // Risk statistics
    const riskStats = await prisma.riskAssessment.groupBy({
      by: ['overallRiskLevel'],
      _count: true
    });

    const highRiskSuppliers = await prisma.supplier.findMany({
      where: {
        riskAssessments: {
          some: {
            overallRiskLevel: {
              in: ['HIGH', 'CRITICAL']
            }
          }
        }
      },
      take: 5,
      select: {
        id: true,
        code: true,
        name: true,
        category: true,
        riskAssessments: {
          orderBy: { assessmentDate: 'desc' },
          take: 1
        }
      }
    });

    // Recent RFQs
    const recentRFQs = await prisma.rFQ.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { responses: true }
        }
      }
    });

    // Upcoming deliveries
    const upcomingDeliveries = await prisma.delivery.findMany({
      where: {
        scheduledDate: {
          gte: new Date(),
          lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next 7 days
        },
        status: {
          in: ['SCHEDULED', 'SHIPPED', 'IN_TRANSIT']
        }
      },
      orderBy: { scheduledDate: 'asc' },
      take: 10,
      include: {
        purchaseOrder: {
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
    });

    // Expiring certifications
    const expiringCerts = await prisma.certification.findMany({
      where: {
        expiryDate: {
          gte: new Date(),
          lte: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // Next 90 days
        },
        status: 'VALID'
      },
      orderBy: { expiryDate: 'asc' },
      take: 10,
      include: {
        supplier: {
          select: {
            code: true,
            name: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        suppliers: {
          total: totalSuppliers,
          active: activeSuppliers,
          byStatus: supplierStats
        },
        purchaseOrders: {
          total: totalPOs,
          thisMonth: thisMonthPOs,
          byStatus: poStats
        },
        risks: {
          distribution: riskStats,
          highRisk: highRiskSuppliers
        },
        recentRFQs,
        upcomingDeliveries,
        expiringCertifications: expiringCerts
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'ダッシュボード情報の取得に失敗しました'
    });
  }
};

export const getKPIs = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter: any = {};
    if (startDate) dateFilter.gte = new Date(startDate as string);
    if (endDate) dateFilter.lte = new Date(endDate as string);

    // Calculate average supplier ratings
    const avgRatings = await prisma.supplier.aggregate({
      where: {
        status: 'ACTIVE',
        ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter })
      },
      _avg: {
        rating: true,
        qualityRating: true,
        deliveryRating: true,
        priceRating: true
      }
    });

    // On-time delivery rate
    const deliveries = await prisma.delivery.findMany({
      where: {
        status: 'DELIVERED',
        ...(Object.keys(dateFilter).length > 0 && { actualDate: dateFilter })
      },
      select: {
        scheduledDate: true,
        actualDate: true
      }
    });

    const onTimeDeliveries = deliveries.filter(d =>
      d.actualDate && d.actualDate <= d.scheduledDate
    ).length;

    const onTimeDeliveryRate = deliveries.length > 0
      ? ((onTimeDeliveries / deliveries.length) * 100).toFixed(2)
      : 0;

    // Total procurement value
    const procurementValue = await prisma.purchaseOrder.aggregate({
      where: {
        status: {
          in: ['CONFIRMED', 'IN_PRODUCTION', 'SHIPPED', 'DELIVERED', 'COMPLETED']
        },
        ...(Object.keys(dateFilter).length > 0 && { orderDate: dateFilter })
      },
      _sum: {
        totalAmount: true
      }
    });

    // Active suppliers trend
    const supplierTrend = await prisma.supplier.groupBy({
      by: ['createdAt'],
      where: {
        status: 'ACTIVE',
        ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter })
      },
      _count: true
    });

    res.json({
      success: true,
      data: {
        avgRatings: {
          overall: avgRatings._avg.rating,
          quality: avgRatings._avg.qualityRating,
          delivery: avgRatings._avg.deliveryRating,
          price: avgRatings._avg.priceRating
        },
        onTimeDeliveryRate: Number(onTimeDeliveryRate),
        totalProcurementValue: procurementValue._sum.totalAmount,
        supplierTrend
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: 'KPI情報の取得に失敗しました'
    });
  }
};
