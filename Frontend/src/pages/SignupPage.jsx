import { CheckSquare } from "lucide-react";

import { SignupForm } from "@/components/auth/SignupForm";

export function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-8">
      <div className="mb-6 flex items-center gap-2 text-lg font-semibold text-foreground">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CheckSquare className="size-4" aria-hidden="true" />
        </span>
        <span>Task Tracker</span>
      </div>
      <SignupForm />
    </div>
  );
}
