import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/http/errors";
import { isInternalAdminEmail } from "@/lib/auth/internal-admin";

export class AdminService {
  assertAdmin(email?: string | null) {
    if (!isInternalAdminEmail(email)) {
      throw new AppError("FORBIDDEN", "Admin access required", 403);
    }
  }

  async listOrganizations() {
    return prisma.organization.findMany({
      include: {
        members: true,
        subscriptions: true,
        usageCounters: {
          orderBy: { periodEnd: "desc" },
          take: 1
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async getOrganization(organizationId: string) {
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        members: true,
        subscriptions: true,
        usageCounters: {
          orderBy: { periodEnd: "desc" },
          take: 6
        }
      }
    });

    if (!organization) {
      throw new AppError("ORG_NOT_FOUND", "Organization not found", 404);
    }

    return organization;
  }

  async updateOrganization(organizationId: string, data: { name?: string }) {
    return prisma.organization.update({
      where: { id: organizationId },
      data
    });
  }
}

export const adminService = new AdminService();
