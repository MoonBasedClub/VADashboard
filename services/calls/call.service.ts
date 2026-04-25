import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/http/errors";

export class CallService {
  async listCalls(organizationId: string) {
    return prisma.call.findMany({
      where: { organizationId },
      include: {
        transcript: true,
        recording: true
      },
      orderBy: { startedAt: "desc" },
      take: 100
    });
  }

  async getCall(organizationId: string, callId: string) {
    const call = await prisma.call.findFirst({
      where: { id: callId, organizationId },
      include: {
        transcript: true,
        recording: true
      }
    });

    if (!call) {
      throw new AppError("CALL_NOT_FOUND", "Call not found", 404);
    }

    return call;
  }

  async getTranscript(organizationId: string, callId: string) {
    const transcript = await prisma.callTranscript.findFirst({
      where: { organizationId, callId }
    });

    if (!transcript) {
      throw new AppError("TRANSCRIPT_NOT_FOUND", "Transcript not found", 404);
    }

    return transcript;
  }

  async getRecording(organizationId: string, callId: string) {
    const recording = await prisma.callRecording.findFirst({
      where: { organizationId, callId }
    });

    if (!recording) {
      throw new AppError("RECORDING_NOT_FOUND", "Recording not found", 404);
    }

    return recording;
  }
}

export const callService = new CallService();
