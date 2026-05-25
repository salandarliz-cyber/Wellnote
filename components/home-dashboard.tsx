"use client";
import React from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from "recharts";
import { format, parseISO } from "date-fns";
import { CheckInEntry } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, Wind, Zap, Heart, ArrowRight, Leaf } from "lucide-react";

interface HomeDashboardProps {
  entries: CheckInEntry[];
  todayEntry: CheckInEntry | null;
  onStartCheckin: () => void;
}

const quotes = [
  "Rest is productive. Your body is working hard.",
  "Documenting your experience is an act of self-advocacy.",
  "You don't have to feel okay to check in.",
  "Every data point tells your story.",
  "Patterns take time to reveal themselves. You're doing the work.",
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function fnColor(fn: number) {
  if (fn >= 7) return "#8FA68B";
  if (fn >= 4) return "#7B9EA8";
  return "#C4956A";
}

export function HomeDashboard({ entries, todayEntry, onStartCheckin }: HomeDashboardProps) {
  const recent = entries.slice(-14);
  const chartData = recent.map((e) => ({ date: format(parseISO(e.date), "MMM d"), fn: e.overallFunction }));
  const last7 = entries.slice(-7);
  const avgFn = last7.length ? Math.round(last7.reduce((a, b) => a + b.overallFunction, 0) / last7.length) : 0;
  const crashDays = last7.filter((e) => e.overallFunction <= 3).length;
  const adlAvg = last7.length ? Math.round((last7.reduce((a, e) => a + Object.values(e.adl).filter(Boolean).length, 0) / last7.length) * 10) / 10 : 0;
  const workImpact = last7.filter((e) => e.work.worsenedSymptoms === "yes").length;
  const quote = quotes[new Date().getDay() % quotes.length];

  return (
    <div className="px-4 pb-32 pt-6 max-w-lg mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-semibold text-[#3D4A52]">{getGreeting()}</h1>
        <p className="text-[#6B7F88] mt-0.5 text-sm">{format(new Date(), "EEEE, MMMM d")}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
        {todayEntry ? <TodayCard entry={todayEntry} onEdit={onStartCheckin} /> : <CheckinCTA onStart={onStartCheckin} />}
      </motion.div>

      {chartData.length > 2 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-3">14-day function</p>
              <ResponsiveContainer width="100%" height={80}>
                <AreaChart data={chartData} margin={{ top: 2, right: 4, left: 4, bottom: 2 }}>
                  <defs>
                    <linearGradient id="homeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7B9EA8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7B9EA8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" hide />
                  <Tooltip contentStyle={{ background: "white", border: "1px solid #EDF5F7", borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [v + "/10", "Function"]} />
                  <Area type="monotone" dataKey="fn" stroke="#7B9EA8" strokeWidth={2} fill="url(#homeGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <motion.div className="grid grid-cols-2 gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
        <StatCard icon={<Heart size={16} />} label="Avg function" value={`${avgFn}/10`} color="#7B9EA8" />
        <StatCard icon={<Zap size={16} />} label="Crash days (7d)" value={String(crashDays)} color="#C4956A" />
        <StatCard icon={<Leaf size={16} />} label="ADLs avg/day" value={String(adlAvg)} color="#8FA68B" />
        <StatCard icon={<Wind size={16} />} label="Work impact (7d)" value={`${workImpact}d`} color="#9B8DB5" />
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.25 }} className="bg-gradient-to-br from-[#EDF5F7] to-[#E8E4F0] rounded-2xl p-5">
        <p className="text-sm text-[#6B7F88] italic leading-relaxed">"{quote}"</p>
      </motion.div>
    </div>
  );
}

function TodayCard({ entry, onEdit }: { entry: CheckInEntry; onEdit: () => void }) {
  const adlCount = Object.values(entry.adl).filter(Boolean).length;
  const repeatColors = { yes: "#8FA68B", maybe: "#7B9EA8", no: "#C4956A" };
  const repeatLabels = { yes: "Yes, can repeat", maybe: "Maybe", no: "No, need rest" };
  return (
    <Card className="overflow-hidden">
      <div className="h-1.5 rounded-t-2xl" style={{ background: fnColor(entry.overallFunction) }} />
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-[#9AADB5] font-medium uppercase tracking-wide">Today's check-in</p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-4xl font-bold" style={{ color: fnColor(entry.overallFunction) }}>{entry.overallFunction}</span>
              <span className="text-sm text-[#9AADB5]">/10</span>
            </div>
          </div>
          <button onClick={onEdit} className="flex items-center gap-1 text-xs text-[#7B9EA8] hover:text-[#6a8d97] transition-colors mt-1">
            Edit <ArrowRight size={12} />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2 mb-4">
          {[
            { label: "Fatigue", val: entry.symptoms.fatigue, icon: <Zap size={12} /> },
            { label: "Brain fog", val: entry.symptoms.brainFog, icon: <Wind size={12} /> },
            { label: "Pain", val: entry.symptoms.pain, icon: <Droplets size={12} /> },
            { label: "Mood", val: entry.symptoms.mood, icon: <Heart size={12} /> },
          ].map((s) => (
            <div key={s.label} className="bg-[#F0F6F8] rounded-xl p-2.5 text-center">
              <div className="text-[#9AADB5] flex justify-center mb-1">{s.icon}</div>
              <p className="text-base font-semibold text-[#3D4A52]">{s.val}</p>
              <p className="text-[10px] text-[#9AADB5] mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="blue" className="text-xs">{adlCount}/6 activities</Badge>
          <Badge className="text-xs" style={{ background: repeatColors[entry.canRepeatTomorrow] + "22", color: repeatColors[entry.canRepeatTomorrow] }}>
            {repeatLabels[entry.canRepeatTomorrow]}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function CheckinCTA({ onStart }: { onStart: () => void }) {
  return (
    <button onClick={onStart} className="w-full rounded-2xl bg-gradient-to-br from-[#7B9EA8] to-[#9B8DB5] p-6 text-left transition-opacity hover:opacity-95 active:opacity-90">
      <p className="text-white/70 text-xs font-medium uppercase tracking-wide mb-1">Today</p>
      <h2 className="text-white text-xl font-semibold leading-snug mb-1">How are you doing?</h2>
      <p className="text-white/80 text-sm mb-4">Takes about 2 minutes. No pressure.</p>
      <div className="inline-flex items-center gap-1.5 bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-xl">
        Check in <ArrowRight size={14} />
      </div>
    </button>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <Card>
      <CardContent className="pt-4 pb-4">
        <div className="flex items-center gap-2 mb-2" style={{ color }}>{icon}<span className="text-xs font-medium text-[#9AADB5]">{label}</span></div>
        <p className="text-2xl font-bold text-[#3D4A52]">{value}</p>
      </CardContent>
    </Card>
  );
}
