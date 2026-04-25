import { LeadStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export class AnalyticsService {
  async getOverview(organizationId: string) {
    const [calls, leads, wonLeads] = await Promise.all([
      prisma.call.count({ where: { organizationId } }),
      prisma.lead.count({ where: { organizationId } }),
      prisma.lead.count({ where: { organizationId, status: LeadStatus.won } })
    ]);

    const revenue = await prisma.lead.aggregate({
      where: { organizationId },
      _sum: { estimatedRevenue: true }
    });

    return {
      calls,
      leads,
      wonLeads,
      estimatedRevenue: Number(revenue._sum.estimatedRevenue ?? 0)
    };
  }

  async getFunnel(organizationId: string) {
    const statuses: LeadStatus[] = [
      LeadStatus.new,
      LeadStatus.qualified,
      LeadStatus.contacted,
      LeadStatus.won,
      LeadStatus.lost
    ];

    const counts = await Promise.all(
      statuses.map(async (status) => ({
        status,
        count: await prisma.lead.count({ where: { organizationId, status } })
      }))
    );

    return counts;
  }

  async getRevenueTrend(organizationId: string) {
    const rows = await prisma.analyticsDaily.findMany({
      where: { organizationId },
      orderBy: { date: "asc" },
      take: 90
    });

    return rows.map((row) => ({
      date: row.date,
      estimatedRevenue: Number(row.estimatedRevenueSum),
      calls: row.callCount,
      leads: row.leadCount
    }));
  }
}

export const analyticsService = new AnalyticsService();
