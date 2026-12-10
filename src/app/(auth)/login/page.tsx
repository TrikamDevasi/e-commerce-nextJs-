import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-80 rounded-[8px] border border-[#374151] bg-[#212121]" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
