import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPerformanceReport(month: string) {
  const startDate = new Date(`${month}-01T00:00:00.000Z`);

  const endDate = new Date(startDate);
  endDate.setUTCMonth(endDate.getUTCMonth() + 1);

  const statusCounts = {
    OPEN: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    REJECTED: 0,
  };

  // Get tickets created before the end of the selected month
  const tickets = await this.prisma.ticket.findMany({
    where: {
      createdAt: {
        lt: endDate,
      },
    },
    select: {
      id: true,
      history: {
        where: {
          changedAt: {
            lt: endDate,
          },
        },
        orderBy: [
          { changedAt: 'desc' },
          { id: 'desc' },
        ],
        take: 1,
        select: {
          newStatus: true,
        },
      },
    },
  });

  // Count OPEN and IN_PROGRESS tickets at the end of the month
  for (const ticket of tickets) {
    const lastHistory = ticket.history[0];

    if (!lastHistory) {
      continue;
    }

    if (
      lastHistory.newStatus === 'OPEN' ||
      lastHistory.newStatus === 'IN_PROGRESS'
    ) {
      statusCounts[lastHistory.newStatus]++;
    }
  }

  // Count tickets resolved during the selected month
  statusCounts.RESOLVED = await this.prisma.ticketHistory.count({
    where: {
      newStatus: 'RESOLVED',
      changedAt: {
        gte: startDate,
        lt: endDate,
      },
    },
  });

  // Count tickets rejected during the selected month
  statusCounts.REJECTED = await this.prisma.ticketHistory.count({
    where: {
      newStatus: 'REJECTED',
      changedAt: {
        gte: startDate,
        lt: endDate,
      },
    },
  });

  const total = Object.values(statusCounts).reduce(
    (sum, count) => sum + count,
    0,
  );

  const percentages = {
    OPEN: total
      ? Math.round((statusCounts.OPEN / total) * 100)
      : 0,
    IN_PROGRESS: total
      ? Math.round((statusCounts.IN_PROGRESS / total) * 100)
      : 0,
    RESOLVED: total
      ? Math.round((statusCounts.RESOLVED / total) * 100)
      : 0,
    REJECTED: total
      ? Math.round((statusCounts.REJECTED / total) * 100)
      : 0,
  };

  return {
    month,
    total,
    statuses: statusCounts,
    percentages,
  };
}
}