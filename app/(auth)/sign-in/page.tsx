"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { AuthCard } from "@/components/layout/auth-card";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/auth/supabase-browser";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ tone: "error" | "success"; message: string } | null>(null);

  const onSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setNotice(null);

    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (signInError) {
      setNotice({ tone: "error", message: signInError.message });
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  const onMagicLink = async () => {
    setLoading(true);
    setNotice(null);

    const supabase = createSupabaseBrowserClient();
    const { error: magicError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`
      }
    });

    setLoading(false);

    if (magicError) {
      setNotice({ tone: "error", message: magicError.message });
      return;
    }

    setNotice({ tone: "success", message: "Magic link sent. Check your inbox." });
  };

  return (
    <AuthCard title="Welcome Back" description="Sign in to manage your AI voice operations.">
      <form onSubmit={onSignIn} className="space-y-4">
        <FormField htmlFor="email" label="Email">
          <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </FormField>
        <FormField htmlFor="password" label="Password">
          <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </FormField>
        {notice ? (
          <p
            className={
              notice.tone === "error"
                ? "rounded-lg border border-destructive/15 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                : "rounded-lg border border-success/15 bg-success/10 px-3 py-2 text-sm text-success"
            }
          >
            {notice.message}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
        <Button type="button" variant="outline" className="w-full" disabled={loading || !email} onClick={onMagicLink}>
          Send Magic Link
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New here? <Link href="/sign-up" className="text-primary underline">Create account</Link>
        </p>
      </form>
    </AuthCard>
  );
}
