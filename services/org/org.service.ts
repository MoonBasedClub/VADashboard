import { MembershipRole } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export class OrgService {
  async resolveDefaultMembership(userId: string) {
    const profile = await prisma.userProfile.findUnique({ where: { userId } });

    if (profile?.defaultOrganizationId) {
      const membership = await prisma.organizationMember.findUnique({
        where: {
          organizationId_userId: {
            organizationId: profile.defaultOrganizationId,
            userId
          }
        }
      });

      if (membership) {
        return {
          organizationId: membership.organizationId,
          role: membership.role
        };
      }
    }

    const fallback = await prisma.organizationMember.findFirst({
      where: { userId },
      orderBy: { createdAt: "asc" }
    });

    if (!fallback) {
      return null;
    }

    await prisma.userProfile.upsert({
      where: { userId },
      create: { userId, defaultOrganizationId: fallback.organizationId },
      update: { defaultOrganizationId: fallback.organizationId }
    });

    return {
      organizationId: fallback.organizationId,
      role: fallback.role
    };
  }

  async bootstrapOrganizationForUser(params: { userId: string; businessName?: string }) {
    const existingMembership = await prisma.organizationMember.findFirst({ where: { userId: params.userId } });

    if (existingMembership) {
      return existingMembership.organizationId;
    }

    const baseName = params.businessName?.trim() || "My Service Business";
    const slugSeed = params.userId.slice(0, 8);

    const organization = await prisma.organization.create({
      data: {
        name: baseName,
        slug: `${slugSeed}-${Date.now()}`,
        ownerUserId: params.userId,
        members: {
          create: {
            userId: params.userId,
            role: MembershipRole.owner
          }
        },
        profiles: {
          create: {
            userId: params.userId
          }
        }
      }
    });

    await prisma.userProfile.upsert({
      where: { userId: params.userId },
      create: {
        userId: params.userId,
        defaultOrganizationId: organization.id
      },
      update: {
        defaultOrganizationId: organization.id
      }
    });

    return organization.id;
  }

  async assertOrgRole(params: { organizationId: string; userId: string; minRole: MembershipRole }) {
    const membership = await prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: params.organizationId,
          userId: params.userId
        }
      }
    });

    if (!membership) {
      return false;
    }

    const hierarchy: Record<MembershipRole, number> = {
      owner: 3,
      admin: 2,
      member: 1
    };

    return hierarchy[membership.role] >= hierarchy[params.minRole];
  }
}

export const orgService = new OrgService();
