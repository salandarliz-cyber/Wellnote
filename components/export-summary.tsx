"use client";
import React from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer, XAxis } from "recharts";
import { format, parseISO, subDays } from "date-fns";
import { CheckInEntry } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { FileText, Copy, Printer } from "lucide-react";

interface ExportSummaryProps { entries: CheckInEntry[]; }

function avg(entries: CheckInEntry[], fn: (e: CheckInEntry) => number): number {
  if (!entries.length) return 0;
  return Math.round((entries.reduce((a, e) => a + fn(e), 0) / entries.length) * 10) / 10;
}

function generateNarrative(p: { avgFn: number; crashDays: number; goodDays: number; avgFatigue: number; avgFog: number; avgPain: number; workWorsened: number; noRepeat: number; total: number }) {
  const fnLevel = p.avgFn >= 7 ? "moderate-to-high" : p.avgFn >= 4 ? "low-to-moderate" : "significantly limited";
  const fatigue = p.avgFatigue >= 7 ? "severe fatigue" : p.avgFatigue >= 5 ? "moderate fatigue" : "mild fatigue";
  const fog = p.avgFog >= 7 ? "significant cognitive impairment" : p.avgFog >= 5 ? "moderate brain fog" : "mild cognitive symptoms";
  const pain = p.avgPain >= 7 ? "significant pain" : p.avgPain >= 5 ? "moderate pain" : "mild pain";
  const crashPct = Math.round((p.crashDays / Math.max(1, p.total)) * 100);
  const noRepeatPct = Math.round((p.noRepeat / Math.max(1, p.total)) * 100);
  return `Over the past 30 days, the patient reported ${fnLevel} functional capacity with an average score of ${p.avgFn}/10. Predominant symptoms included ${fatigue} (avg ${p.avgFatigue}/10), ${fog} (avg ${p.avgFog}/10), and ${pain} (avg ${p.avgPain}/10). Functional crashes (≤3/10) occurred on ${p.crashDays} days (${crashPct}% of the reporting period). The patient indicated they would not be able to repeat the day's activity level on ${p.noRepeat} occasions (${noRepeatPct}% of days), suggesting significant post-exertional symptom exacerbation. Work activity worsened symptoms on ${p.workWorsened} days. These patterns are consistent with a fluctuating, energy-limiting condition requiring ongoing functional accommodation.`;
}

export function ExportSummary({ entries }: ExportSummaryProps) {
  const recent = entries.slice(-30);
  const now = new Date();
  const dateRange = `${format(subDays(now, 30), "MMMM d")} – ${format(now, "MMMM d, yyyy")}`;

  const avgFn = avg(recent, (e) => e.overallFunction);
  const avgFatigue = avg(recent, (e) => e.symptoms.fatigue);
  const avgFog = avg(recent, (e) => e.symptoms.brainFog);
  const avgPain = avg(recent, (e) => e.symptoms.pain);
  const avgMood = avg(recent, (e) => e.symptoms.mood);
  const crashDays = recent.filter((e) => e.overallFunction <= 3).length;
  const goodDays = recent.filter((e) => e.overallFunction >= 7).length;
  const workWorsened = recent.filter((e) => e.work.worsenedSymptoms === "yes").length;
  const noRepeat = recent.filter((e) => e.canRepeatTomorrow === "no").length;

  const adlKeys: Array<[keyof CheckInEntry["adl"], string]> = [
    ["showered","Showering/personal hygiene"],["cooked","Meal preparation"],["cleaned","Household cleaning"],
    ["leftHouse","Leaving home"],["attendedAppointment","Medical appointments"],["managedMedications","Medication management"],
  ];
  const adlFreq: Record<string, number> = {};
  adlKeys.forEach(([k, label]) => { adlFreq[label] = Math.round((recent.filter((e) => e.adl[k]).length / Math.max(1, recent.length)) * 100); });

  const workImpacts = [
    { label: "Late start to work", count: recent.filter((e) => e.work.lateStart).length },
    { label: "Missed meetings/commitments", count: recent.filter((e) => e.work.missedMeetings).length },
    { label: "Required recovery after work", count: recent.filter((e) => e.work.recoveryAfterWork).length },
    { label: "Needed accommodations", count: recent.filter((e) => e.work.neededAccommodations).length },
    { label: "Worked from bed", count: recent.filter((e) => e.work.workedFromBed).length },
    { label: "Abandoned tasks", count: recent.filter((e) => e.work.taskAbandonment).length },
  ];

  const chartData = recent.map((e) => ({ date: format(parseISO(e.date), "MMM d"), fn: e.overallFunction }));
  const narrative = generateNarrative({ avgFn, crashDays, goodDays, avgFatigue, avgFog, avgPain, workWorsened, noRepeat, total: recent.length });

  const copyText = () => {
    const lines = [`WELLNOTE HEALTH SUMMARY`, `Period: ${dateRange}`, ``, `FUNCTIONAL CAPACITY`, `Average: ${avgFn}/10 | Crash days: ${crashDays} | Good days: ${goodDays}`, ``, `SYMPTOM BURDEN`, `Fatigue: ${avgFatigue}/10`, `Brain fog: ${avgFog}/10`, `Pain: ${avgPain}/10`, `Mood/stress: ${avgMood}/10`, ``, `WORK IMPACT`, ...workImpacts.map((w) => `${w.label}: ${w.count} days`), `Work worsened symptoms: ${workWorsened} days`, ``, `DAILY ACTIVITIES (% of days)`, ...Object.entries(adlFreq).map(([k, v]) => `${k}: ${v}%`), ``, `SUMMARY`, narrative, ``, `Generated by WellNote`];
    navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
  };

  return (
    <div className="px-4 pb-32 pt-6 max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#3D4A52]">Health Summary</h1>
            <p className="text-sm text-[#9AADB5] mt-0.5">{dateRange}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EDF5F7] flex items-center justify-center">
            <FileText size={18} className="text-[#7B9EA8]" />
          </div>
        </div>
        <p className="text-xs text-[#9AADB5] italic">This document is a personal health record generated from self-reported daily check-ins. It is not a medical diagnosis.</p>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-3">Functional Capacity</p>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center"><p className="text-xl font-bold text-[#3D4A52]">{avgFn}/10</p><p className="text-xs text-[#9AADB5] mt-0.5">Average</p></div>
              <div className="text-center"><p className="text-xl font-bold text-[#C4956A]">{crashDays}</p><p className="text-xs text-[#9AADB5] mt-0.5">Crash days</p></div>
              <div className="text-center"><p className="text-xl font-bold text-[#8FA68B]">{goodDays}</p><p className="text-xs text-[#9AADB5] mt-0.5">Good days</p></div>
            </div>
            <ResponsiveContainer width="100%" height={60}>
              <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                <defs>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7B9EA8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7B9EA8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" hide />
                <Area type="monotone" dataKey="fn" stroke="#7B9EA8" strokeWidth={1.5} fill="url(#expGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-3">Symptom Burden (avg severity 1–10)</p>
            <div className="space-y-3">
              {[{ label: "Fatigue", val: avgFatigue, color: "#C4956A" }, { label: "Cognitive impairment (brain fog)", val: avgFog, color: "#9B8DB5" }, { label: "Pain", val: avgPain, color: "#B08590" }, { label: "Mood / stress", val: avgMood, color: "#7B9EA8" }].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1"><span className="text-[#6B7F88]">{s.label}</span><span className="font-medium" style={{ color: s.color }}>{s.val}/10</span></div>
                  <div className="h-2 rounded-full bg-[#EDF5F7] overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${s.val * 10}%`, background: s.color }} /></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-3">Work Impact (out of {recent.length} days)</p>
            <div className="space-y-2">
              {workImpacts.map((w) => (
                <div key={w.label} className="flex justify-between items-center py-1.5 border-b border-[#F5F9FA] last:border-0">
                  <span className="text-sm text-[#6B7F88]">{w.label}</span>
                  <span className="text-sm font-semibold text-[#3D4A52]">{w.count} days</span>
                </div>
              ))}
              <div className="flex justify-between items-center py-1.5">
                <span className="text-sm text-[#6B7F88]">Work worsened symptoms</span>
                <span className="text-sm font-semibold text-[#C4956A]">{workWorsened} days</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-3">Activities of Daily Living (% of days)</p>
            <div className="space-y-3">
              {Object.entries(adlFreq).map(([label, pct]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1"><span className="text-[#6B7F88]">{label}</span><span className="text-[#9AADB5]">{pct}%</span></div>
                  <Progress value={pct} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-[#EDF5F7] to-[#F5F0F8] border-0">
          <CardContent className="pt-5">
            <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-3">Summary Narrative</p>
            <p className="text-sm text-[#3D4A52] leading-relaxed">{narrative}</p>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" onClick={copyText} className="flex-1 gap-2"><Copy size={15} /> Copy text</Button>
          <Button onClick={() => window.print()} className="flex-1 gap-2 bg-[#7B9EA8]"><Printer size={15} /> Print / PDF</Button>
        </div>
      </motion.div>
    </div>
  );
}
