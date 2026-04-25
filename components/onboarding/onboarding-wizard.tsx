"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const steps = [
  "Business",
  "Services",
  "Routing",
  "Voice",
  "Review"
] as const;

type WizardState = {
  businessName: string;
  industry: string;
  timezone: string;
  serviceArea: string;
  services: string;
  qualificationQuestions: string;
  transferNumber: string;
  bookingLink: string;
  voiceTone: string;
  scriptNotes: string;
};

const initialState: WizardState = {
  businessName: "",
  industry: "",
  timezone: "America/New_York",
  serviceArea: "",
  services: "",
  qualificationQuestions: "",
  transferNumber: "",
  bookingLink: "",
  voiceTone: "Professional and friendly",
  scriptNotes: ""
};

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [saving, setSaving] = useState(false);
  const [provisioning, setProvisioning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [state, setState] = useState<WizardState>(initialState);

  const progress = useMemo(() => Math.round((step / steps.length) * 100), [step]);

  const updateState = (key: keyof WizardState, value: string) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const saveCurrentStep = async () => {
    setSaving(true);
    setMessage(null);

    const response = await fetch("/api/onboarding/step", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step, payload: state })
    });

    setSaving(false);

    if (!response.ok) {
      setMessage("Unable to save this step. Please try again.");
      return false;
    }

    return true;
  };

  const onNext = async () => {
    const saved = await saveCurrentStep();
    if (!saved) return;

    if (step < steps.length) {
      setDirection(1);
      setStep((current) => current + 1);
      setMessage(null);
      return;
    }

    setProvisioning(true);
    setMessage(null);

    const completeRes = await fetch("/api/onboarding/complete", {
      method: "POST"
    });

    if (!completeRes.ok) {
      setProvisioning(false);
      setMessage("Finalization failed. Your previous steps are saved.");
      return;
    }

    const agentRes = await fetch("/api/retell/provision-agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateVersion: "v1",
        dynamicVariables: {
          business_name: state.businessName,
          industry: state.industry,
          service_area: state.serviceArea,
          services: state.services,
          tone: state.voiceTone,
          booking_link: state.bookingLink
        }
      })
    });

    if (agentRes.ok) {
      const agentData = await agentRes.json();
      const retellAgentId = agentData.data.retellAgentId as string;

      await fetch("/api/retell/provision-number", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ retellAgentId })
      });
    }

    setProvisioning(false);
    setMessage("Onboarding completed. Voice agent provisioning started.");
    router.push("/dashboard");
    router.refresh();
  };

  const onBack = () => {
    setDirection(-1);
    setStep((value) => Math.max(1, value - 1));
    setMessage(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Guided Onboarding</CardTitle>
        <CardDescription>Set up your business profile and launch your first voice agent.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Step {step} of {steps.length}: {steps[step - 1]}
            </p>
            <p className="text-sm font-medium">{progress}%</p>
          </div>
          <div className="h-2 w-full rounded bg-secondary">
            <div className="h-2 rounded bg-primary transition-all duration-page" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="min-h-[280px]"
            >
              {step === 1 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business name</Label>
                    <Input id="businessName" value={state.businessName} onChange={(event) => updateState("businessName", event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Input id="industry" value={state.industry} onChange={(event) => updateState("industry", event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Timezone</Label>
                    <Input id="timezone" value={state.timezone} onChange={(event) => updateState("timezone", event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="serviceArea">Service area</Label>
                    <Input id="serviceArea" value={state.serviceArea} onChange={(event) => updateState("serviceArea", event.target.value)} />
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-2">
                  <Label htmlFor="services">Core services</Label>
                  <Textarea id="services" value={state.services} onChange={(event) => updateState("services", event.target.value)} />
                </div>
              ) : null}

              {step === 3 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="qualificationQuestions">Qualification questions</Label>
                    <Textarea
                      id="qualificationQuestions"
                      value={state.qualificationQuestions}
                      onChange={(event) => updateState("qualificationQuestions", event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="transferNumber">Escalation transfer number</Label>
                    <Input id="transferNumber" value={state.transferNumber} onChange={(event) => updateState("transferNumber", event.target.value)} />
                    <Label htmlFor="bookingLink">Booking link</Label>
                    <Input id="bookingLink" value={state.bookingLink} onChange={(event) => updateState("bookingLink", event.target.value)} />
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-2">
                  <Label htmlFor="voiceTone">Voice tone</Label>
                  <Input id="voiceTone" value={state.voiceTone} onChange={(event) => updateState("voiceTone", event.target.value)} />
                  <Label htmlFor="scriptNotes">Script notes</Label>
                  <Textarea id="scriptNotes" value={state.scriptNotes} onChange={(event) => updateState("scriptNotes", event.target.value)} />
                </div>
              ) : null}

              {step === 5 ? (
                <div className="rounded-md border p-4 text-sm">
                  <p className="font-semibold">Review</p>
                  <p className="mt-2 text-muted-foreground">Confirm your business details and launch provisioning.</p>
                  <pre className="mt-3 overflow-x-auto rounded bg-secondary p-3 text-xs">{JSON.stringify(state, null, 2)}</pre>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>

        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onBack}
            disabled={step === 1 || saving || provisioning}
            className="transition duration-page hover:-translate-y-0.5 hover:shadow-[0_0_16px_hsl(var(--primary)/0.18)]"
          >
            Back
          </Button>
          <Button
            onClick={onNext}
            disabled={saving || provisioning}
            className="transition duration-page hover:-translate-y-0.5 hover:shadow-[0_0_18px_hsl(var(--primary)/0.32)]"
          >
            {step < steps.length ? (saving ? "Saving..." : "Save & Next") : provisioning ? "Provisioning..." : "Complete Onboarding"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
