import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-xl border border-stone-200 bg-white animate-pulse" />
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
