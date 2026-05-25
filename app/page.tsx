"use client";
import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Onboarding } from "@/components/onboarding";
import { HomeDashboard } from "@/components/home-dashboard";
import { DailyCheckin } from "@/components/daily-checkin";
import { TrendsView } from "@/components/trends-view";
import { ExportSummary } from "@/components/export-summary";
import { BottomNav } from "@/components/bottom-nav";
import { loadEntries, isOnboarded, getTodayEntry } from "@/lib/storage";
import { CheckInEntry } from "@/types";

export default function Page() {
  const [view, setView] = useState<string>("loading");
  const [entries, setEntries] = useState<CheckInEntry[]>([]);
  const [todayEntry, setTodayEntry] = useState<CheckInEntry | null>(null);
  const [homeKey, setHomeKey] = useState(0);
  const [mounted, setMounted] = useState(false);   // ← This fixes hydration

  useEffect(() => {
    setMounted(true);
    const data = loadEntries();
    setEntries(data);
    setTodayEntry(getTodayEntry());
    setView(isOnboarded() ? "home" : "onboarding");
  }, []);

  const refresh = () => {
    const data = loadEntries();
    setEntries(data);
    setTodayEntry(getTodayEntry());
    setHomeKey((k) => k + 1);
  };

  const nav = (v: "home" | "checkin" | "trends" | "export") => setView(v);

  // Show nothing (or a safe loading screen) until client is fully mounted
  if (!mounted) {
    return (
      <div className="fixed inset-0 bg-[#FAF8F4] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EDF5F7] flex items-center justify-center">
            <span className="text-2xl">🌿</span>
          </div>
          <p className="text-sm text-[#9AADB5]">WellNote</p>
        </div>
      </div>
    );
  }

  const showNav = view !== "onboarding" && view !== "checkin";

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      <AnimatePresence mode="wait">
        {view === "onboarding" && (
          <motion.div key="onboarding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Onboarding onComplete={() => { refresh(); setView("home"); }} />
          </motion.div>
        )}
        {view === "home" && (
          <motion.div key={`home-${homeKey}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <HomeDashboard entries={entries} todayEntry={todayEntry} onStartCheckin={() => setView("checkin")} />
          </motion.div>
        )}
        {view === "checkin" && (
          <motion.div key="checkin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <DailyCheckin onComplete={() => { refresh(); setView("home"); }} onBack={() => setView("home")} />
          </motion.div>
        )}
        {view === "trends" && (
          <motion.div key="trends" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <TrendsView entries={entries} />
          </motion.div>
        )}
        {view === "export" && (
          <motion.div key="export" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ExportSummary entries={entries} />
          </motion.div>
        )}
      </AnimatePresence>
      {showNav && <BottomNav current={view} onChange={nav} hasTodayEntry={!!todayEntry} />}
    </div>
  );
}