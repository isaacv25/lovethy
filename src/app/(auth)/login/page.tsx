import Link from "next/link";
import { loginAction } from "@/app/actions";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <Card className="w-full max-w-md p-6">
        <Logo className="mb-8" />
        <h1 className="text-2xl font-black text-navy">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Log in with your Supabase email and password. Without env vars, this enters demo mode.
        </p>
        {params.error && (
          <p className="mt-4 rounded-md bg-rose/10 p-3 text-sm font-semibold text-navy">
            Login failed. Check your email and password.
          </p>
        )}
        <form action={loginAction} className="mt-6 space-y-4">
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
          />
          <input
            name="password"
            type="password"
            required
            placeholder="Password"
            className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
          />
          <Button className="w-full" type="submit">
            Log in
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          New here?{" "}
          <Link href="/signup" className="font-bold text-navy">
            Create an account
          </Link>
        </p>
      </Card>
    </main>
  );
}
