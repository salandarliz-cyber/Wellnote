"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { setOnboarded } from "@/lib/storage";

interface OnboardingProps { onComplete: () => void; }

const screens = [
  {
    emoji: "🌿",
    gradient: "from-[#EDF5F7] to-[#D4E4D1]",
    title: "You are safely\ndocumenting patterns",
    body: "WellNote is a gentle space to track how you feel each day — not to judge, measure, or score you.",
    cta: "Begin gently",
  },
  {
    emoji: "📋",
    gradient: "from-[#EDF5F7] to-[#E8E4F0]",
    title: "Two minutes,\nonce a day",
    body: "Log your functional capacity, symptoms, activities of daily living, and work impact. Everything is private and stored only on your device.",
    cta: "Continue",
  },
  {
    emoji: "📄",
    gradient: "from-[#EDF5F7] to-[#F0E0D0]",
    title: "Ready when\nyou need it",
    body: "Your data builds into a health summary you can share with your doctor, disability case manager, or HR — in plain, clear language.",
    cta: "Start tracking",
  },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [screen, setScreen] = useState(0);
  const [direction, setDirection] = useState(1);

  const advance = () => {
    if (screen < screens.length - 1) { setDirection(1); setScreen((s) => s + 1); }
    else { setOnboarded(); onComplete(); }
  };
  const skip = () => { setOnboarded(); onComplete(); };
  const s = screens[screen];

  return (
    <div className="fixed inset-0 bg-[#FAF8F4] flex flex-col">
      <div className="flex justify-end p-5">
        <button onClick={skip} className="text-sm text-[#9AADB5] hover:text-[#6B7F88] transition-colors">Skip intro</button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-8 pb-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={screen}
            custom={direction}
            initial={{ x: direction * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full max-w-sm flex flex-col items-center gap-8"
          >
            <div className={`w-28 h-28 rounded-3xl bg-gradient-to-br ${s.gradient} flex items-center justify-center shadow-sm`}>
              <span style={{ fontSize: 52 }}>{s.emoji}</span>
            </div>
            <div className="text-center space-y-3">
              <h1 className="text-2xl font-semibold text-[#3D4A52] leading-snug whitespace-pre-line">{s.title}</h1>
              <p className="text-base text-[#6B7F88] leading-relaxed">{s.body}</p>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="flex gap-2 mt-10">
          {screens.map((_, i) => (
            <div key={i} className={`rounded-full transition-all duration-300 ${i === screen ? "w-6 h-2 bg-[#7B9EA8]" : "w-2 h-2 bg-[#C8DDE3]"}`} />
          ))}
        </div>
        <Button onClick={advance} size="lg" className="mt-8 w-full max-w-xs rounded-2xl bg-[#7B9EA8] hover:bg-[#6a8d97] text-white font-semibold text-base h-14">
          {s.cta}
        </Button>
      </div>
    </div>
  );
}
