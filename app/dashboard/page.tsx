"use client";

import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { clearTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-red-500" />
          Verifying session...
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-zinc-100">
      {/* Subtle Top Red Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-[300px] w-[700px] -translate-x-1/2 rounded-full bg-red-600/15 blur-[130px]" />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-20 border-b border-red-950/50 bg-zinc-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.9)]" />
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-red-400 bg-clip-text text-transparent">
              Command Dashboard
            </h1>
          </div>

          <Button
            onClick={handleLogout}
            className="border border-red-800/60 bg-red-950/40 text-red-300 transition-all hover:border-red-500 hover:bg-red-600 hover:text-white hover:shadow-[0_0_20px_-4px_rgba(220,38,38,0.8)]"
          >
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-5xl space-y-6 p-6 pt-10">
        <Card className="border-red-950/60 bg-zinc-950/80 backdrop-blur-xl shadow-[0_0_40px_-15px_rgba(220,38,38,0.25)]">
          <div className="h-1 w-full bg-gradient-to-r from-red-900 via-red-500 to-red-900 rounded-t-xl" />
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-2xl font-bold text-white">
              Welcome back!
            </CardTitle>
            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/50 px-3 py-1 text-xs font-medium text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
              Session Active
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-zinc-400 leading-relaxed">
              You are securely authenticated. Your active JWT session token is
              encrypted and stored locally in your browser.
            </p>

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-lg border border-zinc-800/80 bg-black/60 p-4">
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Security Status
                </p>
                <p className="mt-1 font-semibold text-red-400">
                  JWT Bearer Protected
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-black/60 p-4">
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Storage Mode
                </p>
                <p className="mt-1 font-semibold text-zinc-200">
                  Client LocalStorage
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
