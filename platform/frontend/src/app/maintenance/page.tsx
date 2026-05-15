import { AlertTriangle } from "lucide-react";

export default function MaintenancePage() {
  const message =
    process.env.ARCHESTRA_MAINTENANCE_MODE_MESSAGE?.trim() ||
    "This deployment is temporarily unavailable for maintenance.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <section className="w-full max-w-lg rounded-lg border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Maintenance mode
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {message}
        </p>
      </section>
    </main>
  );
}
