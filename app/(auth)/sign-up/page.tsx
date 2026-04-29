"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { AuthCard } from "@/components/layout/auth-card";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/auth/supabase-browser";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/dashboard`
      }
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <AuthCard title="Create Account" description="Launch your multi-tenant voice operations workspace.">
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField htmlFor="full_name" label="Full name">
          <Input id="full_name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
        </FormField>
        <FormField htmlFor="email" label="Email">
          <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </FormField>
        <FormField htmlFor="password" label="Password" hint="Use at least 8 characters.">
          <Input id="password" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
        </FormField>
        {error ? <p className="rounded-lg border border-destructive/15 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/sign-in" className="text-primary underline">Sign in</Link>
        </p>
      </form>
    </AuthCard>
  );
}
