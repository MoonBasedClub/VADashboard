import { AgentStatus, PhoneNumberStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { withRetry } from "@/lib/http/retry";
import { retellRequest } from "@/services/retell/retell.client";

type ProvisionAgentInput = {
  organizationId: string;
  templateVersion: string;
  dynamicVariables: Record<string, unknown>;
};

type ProvisionNumberInput = {
  organizationId: string;
  retellAgentId: string;
  areaCode?: string;
};

export class RetellService {
  async provisionAgent(input: ProvisionAgentInput) {
    const payload = {
      response_engine: {
        type: "retell-llm"
      },
      agent_name: `org-${input.organizationId.slice(0, 8)}-agent`,
      voice_id: "11labs-Adrian",
      dynamic_variables: input.dynamicVariables
    };

    const response = await withRetry(
      () => retellRequest<{ agent_id: string }>("/create-agent", { method: "POST", body: JSON.stringify(payload) }),
      { label: "retell.provision_agent", attempts: 3 }
    );

    return prisma.voiceAgent.create({
      data: {
        organizationId: input.organizationId,
        retellAgentId: response.agent_id,
        templateVersion: input.templateVersion,
        dynamicVariablesJson: input.dynamicVariables as Prisma.InputJsonValue,
        status: AgentStatus.active
      }
    });
  }

  async provisionPhoneNumber(input: ProvisionNumberInput) {
    const payload = {
      area_code: input.areaCode,
      inbound_agent_id: input.retellAgentId
    };

    const response = await withRetry(
      () => retellRequest<{ phone_number: string; phone_number_id: string }>("/create-phone-number", { method: "POST", body: JSON.stringify(payload) }),
      { label: "retell.provision_phone_number", attempts: 3 }
    );

    const agent = await prisma.voiceAgent.findFirst({
      where: { retellAgentId: input.retellAgentId, organizationId: input.organizationId }
    });

    return prisma.phoneNumber.create({
      data: {
        organizationId: input.organizationId,
        retellPhoneNumberId: response.phone_number_id,
        e164: response.phone_number,
        assignedAgentId: agent?.id,
        status: PhoneNumberStatus.active
      }
    });
  }
}

export const retellService = new RetellService();
