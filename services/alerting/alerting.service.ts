import { logger } from "@/lib/observability/logger";

type AlertingProvider = "none" | "slack";

type WebhookFailureAlert = {
  provider: string;
  eventId: string;
  organizationId?: string | null;
  eventType?: string;
  attemptCount: number;
  status: string;
  errorCode?: string;
  errorMessage: string;
  occurredAt: string;
};

function getAlertingProvider(): AlertingProvider {
  const provider = (process.env.ALERTING_PROVIDER ?? "none").toLowerCase();
  return provider === "slack" ? "slack" : "none";
}

function toSlackBody(payload: WebhookFailureAlert) {
  return {
    text: `Webhook failure detected: ${payload.provider}/${payload.eventId}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "Webhook Failure Alert"
        }
      },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*Provider*\n${payload.provider}` },
          { type: "mrkdwn", text: `*Event ID*\n${payload.eventId}` },
          { type: "mrkdwn", text: `*Status*\n${payload.status}` },
          { type: "mrkdwn", text: `*Attempts*\n${payload.attemptCount}` },
          { type: "mrkdwn", text: `*Org*\n${payload.organizationId ?? "unknown"}` },
          { type: "mrkdwn", text: `*Time*\n${payload.occurredAt}` }
        ]
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Error*\n${payload.errorCode ? `${payload.errorCode}: ` : ""}${payload.errorMessage}`
        }
      }
    ]
  };
}

export class AlertingService {
  async notifyWebhookFailure(payload: WebhookFailureAlert) {
    const provider = getAlertingProvider();

    if (provider === "none") {
      return { sent: false, provider };
    }

    if (provider === "slack") {
      const webhookUrl = process.env.ALERTING_SLACK_WEBHOOK_URL;
      if (!webhookUrl) {
        logger.warn("Slack alerting enabled but webhook URL missing");
        return { sent: false, provider };
      }

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(toSlackBody(payload))
      });

      if (!response.ok) {
        logger.error("Failed to send Slack webhook alert", {
          status: response.status,
          provider,
          payload
        });
        return { sent: false, provider };
      }

      return { sent: true, provider };
    }

    return { sent: false, provider };
  }
}

export const alertingService = new AlertingService();
