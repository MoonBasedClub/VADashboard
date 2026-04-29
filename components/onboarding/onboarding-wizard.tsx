"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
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
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border/70 bg-secondary/30">
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="eyebrow">Guided Onboarding</p>
            <CardTitle>Launch Your First Voice Agent</CardTitle>
            <CardDescription className="max-w-2xl">
              Set up the operating context your AI assistant needs: business details, services, routing instructions, and tone.
            </CardDescription>
          </div>
          <div className="grid gap-2 md:grid-cols-5">
            {steps.map((item, index) => {
              const active = index + 1 === step;
              const complete = index + 1 < step;

              return (
                <div
                  key={item}
                  className={
                    active
                      ? "rounded-xl border border-primary/20 bg-primary/10 px-4 py-3"
                      : complete
                        ? "rounded-xl border border-success/20 bg-success/10 px-4 py-3"
                        : "rounded-xl border border-border/70 bg-card/60 px-4 py-3"
                  }
                >
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Step {index + 1}</p>
                  <p className="mt-1 text-sm font-medium tracking-[-0.02em]">{item}</p>
                </div>
              );
            })}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Step {step} of {steps.length}: {steps[step - 1]}
            </p>
            <p className="text-sm font-medium">{progress}%</p>
          </div>
          <Progress value={progress} />
        </div>

        <div className="panel-surface-subtle relative overflow-hidden p-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="min-h-[280px]"
            >
              {step === 1 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField htmlFor="businessName" label="Business name">
                    <Input id="businessName" value={state.businessName} onChange={(event) => updateState("businessName", event.target.value)} />
                  </FormField>
                  <FormField htmlFor="industry" label="Industry">
                    <Input id="industry" value={state.industry} onChange={(event) => updateState("industry", event.target.value)} />
                  </FormField>
                  <FormField htmlFor="timezone" label="Timezone">
                    <Input id="timezone" value={state.timezone} onChange={(event) => updateState("timezone", event.target.value)} />
                  </FormField>
                  <FormField htmlFor="serviceArea" label="Service area" hint="List the locations or regions the assistant should reference.">
                    <Input id="serviceArea" value={state.serviceArea} onChange={(event) => updateState("serviceArea", event.target.value)} />
                  </FormField>
                </div>
              ) : null}

              {step === 2 ? (
                <FormField htmlFor="services" label="Core services" hint="Describe the services the assistant should qualify and route.">
                  <Textarea id="services" value={state.services} onChange={(event) => updateState("services", event.target.value)} />
                </FormField>
              ) : null}

              {step === 3 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField htmlFor="qualificationQuestions" label="Qualification questions" hint="Capture the must-ask questions for intake and prioritization.">
                    <Textarea
                      id="qualificationQuestions"
                      value={state.qualificationQuestions}
                      onChange={(event) => updateState("qualificationQuestions", event.target.value)}
                    />
                  </FormField>
                  <div className="space-y-4">
                    <FormField htmlFor="transferNumber" label="Escalation transfer number">
                    <Input id="transferNumber" value={state.transferNumber} onChange={(event) => updateState("transferNumber", event.target.value)} />
                    </FormField>
                    <FormField htmlFor="bookingLink" label="Booking link">
                    <Input id="bookingLink" value={state.bookingLink} onChange={(event) => updateState("bookingLink", event.target.value)} />
                    </FormField>
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-4">
                  <FormField htmlFor="voiceTone" label="Voice tone">
                  <Input id="voiceTone" value={state.voiceTone} onChange={(event) => updateState("voiceTone", event.target.value)} />
                  </FormField>
                  <FormField htmlFor="scriptNotes" label="Script notes" hint="Add special phrasing, constraints, or escalation context.">
                  <Textarea id="scriptNotes" value={state.scriptNotes} onChange={(event) => updateState("scriptNotes", event.target.value)} />
                  </FormField>
                </div>
              ) : null}

              {step === 5 ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-base font-semibold tracking-[-0.03em]">Review</p>
                    <p className="mt-2 text-sm text-muted-foreground">Confirm your business details and launch provisioning.</p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {[
                      ["Business", state.businessName || "Not provided"],
                      ["Industry", state.industry || "Not provided"],
                      ["Timezone", state.timezone || "Not provided"],
                      ["Service area", state.serviceArea || "Not provided"],
                      ["Services", state.services || "Not provided"],
                      ["Voice tone", state.voiceTone || "Not provided"]
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-border/70 bg-card/75 p-4">
                        <p className="eyebrow">{label}</p>
                        <p className="mt-2 text-sm leading-6 text-foreground">{value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border/70 bg-card/75 p-4">
                    <p className="eyebrow">Routing and Notes</p>
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-muted-foreground">
                      {JSON.stringify(state, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>

        {message ? (
          <p className="rounded-lg border border-primary/12 bg-primary/8 px-3 py-2 text-sm text-muted-foreground">{message}</p>
        ) : null}

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onBack}
            disabled={step === 1 || saving || provisioning}
          >
            Back
          </Button>
          <Button onClick={onNext} disabled={saving || provisioning}>
            {step < steps.length ? (saving ? "Saving..." : "Save & Next") : provisioning ? "Provisioning..." : "Complete Onboarding"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
