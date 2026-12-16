import { Button } from "@comic-book-catalogue/ui/components/button";
import {
  createFileRoute,
  redirect,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpenText,
  Loader2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { BookCover } from "@/components/book-cover";
import { BrandMark } from "@/components/brand-mark";
import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  beforeLoad: async () => {
    const session = await authClient.getSession();

    if (session.data) {
      throw redirect({ to: "/dashboard" });
    }
  },
});

const DEMO_EMAIL = "owner@comicvault.test";
const DEMO_PASSWORD = "ComicVault123!";

function LoginPage() {
  const [showSignIn, setShowSignIn] = useState(true);
  const [demoPending, setDemoPending] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();

  const handleDemoSignIn = async () => {
    setDemoPending(true);

    try {
      await authClient.signIn.email(
        { email: DEMO_EMAIL, password: DEMO_PASSWORD },
        {
          onSuccess: async () => {
            await router.invalidate();
            await navigate({ to: "/dashboard" });
            toast.success("Signed in to the demo workspace.");
          },
          onError: (error) => {
            toast.error(
              error.error.message ||
                "Demo sign-in failed. Run npm run db:seed first.",
            );
            setDemoPending(false);
          },
        },
      );
    } catch {
      toast.error("Something went wrong. Please try again.");
      setDemoPending(false);
    }
  };

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-stone-950 p-10 text-stone-50 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, rgba(245,158,11,0.18), transparent 35%), radial-gradient(circle at 85% 75%, rgba(239,68,68,0.16), transparent 40%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <div className="relative z-10">
          <BrandMark inverted />
        </div>

        <div className="relative z-10 max-w-md space-y-6 pb-16">
          <div className="inline-flex items-center gap-1.5 border border-white/15 bg-white/5 px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-amber-300 uppercase">
            <Sparkles className="size-3" />
            Behind the counter
          </div>
          <h2 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance">
            Every issue.
            <br />
            Every collector.
            <br />
            <span className="text-amber-400">One counter.</span>
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-stone-400">
            The operations workspace for a second-hand comic book store —
            catalogue, clientele and orders in one place.
          </p>

          <div className="grid gap-3 pt-2 text-xs text-stone-300">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center border border-white/15 bg-white/5 text-amber-300">
                <BookOpenText className="size-3.5" />
              </span>
              Track stock, grades and inventory value
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center border border-white/15 bg-white/5 text-amber-300">
                <Users className="size-3.5" />
              </span>
              Know every collector and their order history
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center border border-white/15 bg-white/5 text-amber-300">
                <ShieldCheck className="size-3.5" />
              </span>
              Move orders from intake to collection
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-end justify-between">
          <p className="font-mono text-[9px] tracking-[0.2em] text-stone-500 uppercase">
            Catalogue · Clientele · Orders
          </p>
          <div className="relative h-40 w-44" aria-hidden="true">
            <div className="absolute top-5 right-14 rotate-[-10deg]">
              <BookCover
                title="Watchmen"
                size="md"
                className="w-20 opacity-90 shadow-2xl"
              />
            </div>
            <div className="absolute top-0 right-4 rotate-[7deg]">
              <BookCover
                title="Uzumaki"
                size="md"
                className="w-20 opacity-90 shadow-2xl"
              />
            </div>
            <div className="absolute top-10 right-8 rotate-[1deg]">
              <BookCover
                title="Saga"
                size="md"
                className="w-24 opacity-95 shadow-2xl"
              />
            </div>
          </div>
        </div>
      </aside>

      <main className="bg-background flex flex-col">
        <div className="border-border flex items-center justify-between border-b px-5 py-4 lg:hidden">
          <BrandMark />
          <span className="text-muted-foreground font-mono text-[9px] tracking-[0.18em] uppercase">
            Staff only
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center p-5 sm:p-10">
          <div className="w-full max-w-sm space-y-6">
            <div className="border-border bg-card border p-5 shadow-sm sm:p-6">
              {showSignIn ? (
                <SignInForm onSwitchToSignUp={() => setShowSignIn(false)} />
              ) : (
                <SignUpForm onSwitchToSignIn={() => setShowSignIn(true)} />
              )}
            </div>

            <div className="border border-dashed border-amber-500/40 bg-amber-500/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.18em] text-amber-700 uppercase dark:text-amber-300">
                    Demo workspace
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                    Use the seeded owner account to explore the store with real
                    data.
                  </p>
                  <p className="text-muted-foreground mt-2 font-mono text-[10px]">
                    {DEMO_EMAIL} · {DEMO_PASSWORD}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDemoSignIn}
                  disabled={demoPending}
                  className="shrink-0 border-amber-500/40"
                >
                  {demoPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ArrowUpRight className="size-3.5" />
                  )}
                  Enter
                </Button>
              </div>
            </div>

            <p className="text-muted-foreground text-center text-[10px] leading-relaxed">
              ComicVault internal operations. Unauthorised access is not
              permitted.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
