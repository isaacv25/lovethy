import Link from "next/link";
import { signUpAction } from "@/app/actions";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <Card className="w-full max-w-md p-6">
        <Logo className="mb-8" />
        <h1 className="text-2xl font-black text-navy">Create your profile</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Usernames are unique and public. Emails are only used for authentication.
        </p>
        {params.error && (
          <p className="mt-4 rounded-md bg-rose/10 p-3 text-sm font-semibold text-navy">
            {params.error === "username"
              ? "That username is already taken."
              : "Signup could not be completed."}
          </p>
        )}
        <form action={signUpAction} className="mt-6 space-y-4">
          <input
            name="displayName"
            required
            placeholder="Display name"
            className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
          />
          <input
            name="username"
            required
            placeholder="username"
            className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
          />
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
            minLength={6}
            placeholder="Password"
            className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm"
          />
          <Button className="w-full" type="submit">
            Sign up
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          Already registered?{" "}
          <Link href="/login" className="font-bold text-navy">
            Log in
          </Link>
        </p>
      </Card>
    </main>
  );
}
