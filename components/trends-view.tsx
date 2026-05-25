"use client";
import React from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format, parseISO } from "date-fns";
import { CheckInEntry } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

interface TrendsViewProps { entries: CheckInEntry[]; }

const CT = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#EDF5F7] rounded-xl px-3 py-2 shadow-sm text-xs">
      <p className="text-[#9AADB5] mb-1">{label}</p>
      {payload.map((p) => <p key={p.name} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>)}
    </div>
  );
};

function avg(entries: CheckInEntry[], fn: (e: CheckInEntry) => number) {
  if (!entries.length) return 0;
  return Math.round((entries.reduce((a, e) => a + fn(e), 0) / entries.length) * 10) / 10;
}

export function TrendsView({ entries }: TrendsViewProps) {
  const r = entries.slice(-30);
  const fnData = r.map((e) => ({ date: format(parseISO(e.date), "MMM d"), fn: e.overallFunction }));
  const symptomData = r.map((e) => ({ date: format(parseISO(e.date), "MMM d"), fatigue: e.symptoms.fatigue, brainFog: e.symptoms.brainFog, pain: e.symptoms.pain, stress: e.symptoms.mood }));
  const workData = r.map((e) => ({ date: format(parseISO(e.date), "MMM d"), attempted: e.work.hoursAttempted, completed: e.work.hoursCompleted }));
  const adlData = r.map((e) => ({ date: format(parseISO(e.date), "MMM d"), count: Object.values(e.adl).filter(Boolean).length }));
  const adlKeys: Array<{ key: keyof CheckInEntry["adl"]; label: string }> = [
    { key: "showered", label: "Showered" }, { key: "cooked", label: "Cooked" }, { key: "cleaned", label: "Cleaned" },
    { key: "leftHouse", label: "Left house" }, { key: "attendedAppointment", label: "Attended appt" }, { key: "managedMedications", label: "Medications" },
  ];

  return (
    <div className="px-4 pb-32 pt-6 max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-semibold text-[#3D4A52] mb-5">Trends</h1>
      </motion.div>

      <Tabs defaultValue="function">
        <TabsList className="w-full mb-5">
          <TabsTrigger value="function" className="flex-1 text-xs">Function</TabsTrigger>
          <TabsTrigger value="symptoms" className="flex-1 text-xs">Symptoms</TabsTrigger>
          <TabsTrigger value="work" className="flex-1 text-xs">Work</TabsTrigger>
          <TabsTrigger value="activities" className="flex-1 text-xs">ADLs</TabsTrigger>
        </TabsList>

        <TabsContent value="function">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-4">Functional capacity (30 days)</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={fnData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
                  <defs>
                    <linearGradient id="fnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7B9EA8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#7B9EA8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F6F8" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CT />} />
                  <Area type="monotone" dataKey="fn" name="Function" stroke="#7B9EA8" strokeWidth={2.5} fill="url(#fnGrad)" dot={false} activeDot={{ r: 4, fill: "#7B9EA8" }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: "Average", value: avg(r, (e) => e.overallFunction) + "/10" },
              { label: "Best day", value: Math.max(...r.map((e) => e.overallFunction)) + "/10" },
              { label: "Crash days", value: r.filter((e) => e.overallFunction <= 3).length + " days" },
            ].map((s) => (
              <Card key={s.label}><CardContent className="pt-4 pb-4 text-center"><p className="text-lg font-bold text-[#3D4A52]">{s.value}</p><p className="text-xs text-[#9AADB5] mt-0.5">{s.label}</p></CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="symptoms">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-4">Symptom levels (30 days)</p>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={symptomData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F6F8" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CT />} />
                  <Line type="monotone" dataKey="fatigue" name="Fatigue" stroke="#C4956A" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="brainFog" name="Brain fog" stroke="#9B8DB5" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="pain" name="Pain" stroke="#B08590" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="stress" name="Stress" stroke="#7B9EA8" strokeWidth={2} dot={false} strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-3">
                {[{ label: "Fatigue", color: "#C4956A" }, { label: "Brain fog", color: "#9B8DB5" }, { label: "Pain", color: "#B08590" }, { label: "Stress", color: "#7B9EA8" }].map((l) => (
                  <div key={l.label} className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 rounded-full" style={{ background: l.color }} />
                    <span className="text-xs text-[#9AADB5]">{l.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="work">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-4">Work hours: attempted vs. completed</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={workData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F6F8" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CT />} />
                  <Bar dataKey="attempted" name="Attempted" fill="#C8DDE3" radius={[4,4,0,0]} />
                  <Bar dataKey="completed" name="Completed" fill="#7B9EA8" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {[
              { label: "Avg completion rate", value: Math.round((r.reduce((a, e) => a + (e.work.hoursAttempted > 0 ? e.work.hoursCompleted / e.work.hoursAttempted : 0), 0) / Math.max(1, r.filter((e) => e.work.hoursAttempted > 0).length)) * 100) + "%" },
              { label: "Days work worsened symptoms", value: r.filter((e) => e.work.worsenedSymptoms === "yes").length + " days" },
            ].map((s) => (
              <Card key={s.label}><CardContent className="pt-4 pb-4"><p className="text-lg font-bold text-[#3D4A52]">{s.value}</p><p className="text-xs text-[#9AADB5] mt-0.5 leading-snug">{s.label}</p></CardContent></Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activities">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-4">Daily activities completed</p>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={adlData} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
                  <defs>
                    <linearGradient id="adlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8FA68B" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#8FA68B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F6F8" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis domain={[0, 6]} tick={{ fontSize: 10, fill: "#9AADB5" }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CT />} />
                  <Area type="monotone" dataKey="count" name="ADLs" stroke="#8FA68B" strokeWidth={2} fill="url(#adlGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="mt-4">
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-[#9AADB5] uppercase tracking-wide mb-4">Frequency by activity</p>
              <div className="space-y-3">
                {adlKeys.map((a) => {
                  const pct = Math.round((r.filter((e) => e.adl[a.key]).length / Math.max(1, r.length)) * 100);
                  return (
                    <div key={a.key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#6B7F88]">{a.label}</span>
                        <span className="text-[#9AADB5]">{pct}%</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
