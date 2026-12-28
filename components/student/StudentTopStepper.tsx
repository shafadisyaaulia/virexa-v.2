"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  User,
  HelpCircle,
  FlaskConical,
  Heart,
  Award,
  Check,
  Lock,
} from "lucide-react";

export type StudentStepKey =
  | "identity"
  | "preTest"
  | "virtualLab"
  | "jurnalRefleksi"
  | "postTest";

export interface StudentStepStatus {
  identity: boolean;
  preTest: boolean;
  virtualLab: boolean;
  jurnalRefleksi: boolean;
  postTest: boolean;
}

interface StudentTopStepperProps {
  activeStep: StudentStepKey;
  stepStatus: StudentStepStatus;
  hasSession?: boolean;
  compact?: boolean;
}

const STEPS: Array<{
  key: StudentStepKey;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "identity", label: "1. Masuk Kelas", href: "/student/identity", icon: User },
  { key: "preTest", label: "2. Pre-Test", href: "/student/pre-test", icon: HelpCircle },
  { key: "virtualLab", label: "3. Lab 3D", href: "/student/virtual-lab", icon: FlaskConical },
  { key: "jurnalRefleksi", label: "4. Refleksi", href: "/student/jurnal-refleksi", icon: Heart },
  { key: "postTest", label: "5. Post-Test", href: "/student/post-test", icon: Award },
];

export default function StudentTopStepper({
  activeStep,
  stepStatus,
  hasSession = true,
  compact = false,
}: StudentTopStepperProps) {
  const router = useRouter();

  return (
    <div className={`w-full flex justify-center ${compact ? "py-1.5 px-3" : "py-2.5 px-4"} z-30 shrink-0`}>
      <nav
        aria-label="Alur Pembelajaran VIREXA"
        className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/95 backdrop-blur-xl px-2 py-1.5 rounded-full border border-indigo-200/80 shadow-[0_6px_24px_rgba(91,63,224,0.12)] overflow-x-auto max-w-full"
      >
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isActive = activeStep === step.key;
          const isDone = stepStatus[step.key];
          const isLocked = !hasSession && step.key !== "identity";

          return (
            <React.Fragment key={step.key}>
              <button
                type="button"
                disabled={isLocked || isActive}
                onClick={() => !isLocked && !isActive && router.push(step.href)}
                className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-[#6546f0] to-[#5b3fe0] text-white shadow-md shadow-indigo-500/30 scale-[1.02]"
                    : isDone
                    ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80"
                    : isLocked
                    ? "text-slate-300 cursor-not-allowed"
                    : "text-[#2a1a4a]/80 hover:bg-indigo-50 hover:text-[#5b3fe0]"
                }`}
              >
                {isDone && !isActive ? (
                  <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : isLocked ? (
                  <Lock className="w-3 h-3 shrink-0 text-slate-300" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-[#ffd23f]" : "text-slate-400 group-hover:text-[#5b3fe0]"}`} />
                )}
                <span>{step.label}</span>
              </button>

              {index < STEPS.length - 1 && (
                <div
                  className={`hidden sm:block w-4 h-0.5 rounded-full transition-colors ${
                    isDone ? "bg-emerald-300" : "bg-slate-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
