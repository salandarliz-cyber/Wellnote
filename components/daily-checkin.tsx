"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { CheckInEntry, WorkData, ADLData, SymptomData } from "@/types";
import { getTodayEntry, saveEntry } from "@/lib/storage";
import { ScalePicker } from "@/components/scale-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyCheckinProps { onComplete: () => void; onBack: () => void; }

const STEPS = ["How are you today?","Symptoms","Work impact","Daily activities","Notes","Review"];

function blankEntry(): CheckInEntry {
  return {
    date: format(new Date(), "yyyy-MM-dd"),
    overallFunction: 5,
    symptoms: { fatigue: 5, brainFog: 5, pain: 5, mood: 5 },
    canRepeatTomorrow: "maybe",
    work: { hoursAttempted: 0, hoursCompleted: 0, worsenedSymptoms: "didnt-work", lateStart: false, missedMeetings: false, recoveryAfterWork: false, neededAccommodations: false, workedFromBed: false, taskAbandonment: false },
    adl: { showered: false, cooked: false, cleaned: false, leftHouse: false, attendedAppointment: false, managedMedications: false },
    biggestChallenge: "", notes: "", timestamp: Date.now(),
  };
}

export function DailyCheckin({ onComplete, onBack }: DailyCheckinProps) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [entry, setEntry] = useState<CheckInEntry>(blankEntry);
  const [done, setDone] = useState(false);

  useEffect(() => { const e = getTodayEntry(); if (e) setEntry(e); }, []);

  const goNext = () => {
    if (step < STEPS.length - 1) { setDir(1); setStep((s) => s + 1); }
    else handleSave();
  };
  const goPrev = () => {
    if (step === 0) onBack();
    else { setDir(-1); setStep((s) => s - 1); }
  };
  const handleSave = () => {
    saveEntry({ ...entry, timestamp: Date.now() });
    setDone(true);
    setTimeout(onComplete, 2200);
  };

  const setSymptom = (key: keyof SymptomData, val: number) => setEntry((e) => ({ ...e, symptoms: { ...e.symptoms, [key]: val } }));
  const setWork = (key: keyof WorkData, val: WorkData[keyof WorkData]) => setEntry((e) => ({ ...e, work: { ...e.work, [key]: val } }));
  const setAdl = (key: keyof ADLData, val: boolean) => setEntry((e) => ({ ...e, adl: { ...e.adl, [key]: val } }));

  if (done) {
    return (
      <div className="fixed inset-0 bg-[#FAF8F4] flex flex-col items-center justify-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="flex flex-col items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[#D4E4D1] flex items-center justify-center">
            <Check size={36} className="text-[#8FA68B]" strokeWidth={2.5} />
          </div>
          <div className="text-center">
            <h2 className="text-xl font-semibold text-[#3D4A52]">Logged ✓</h2>
            <p className="text-[#6B7F88] text-sm mt-1">Thank you for checking in.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#FAF8F4] flex flex-col">
      <div className="flex items-center gap-3 px-4 pt-14 pb-4">
        <button onClick={goPrev} className="w-10 h-10 rounded-xl bg-white border border-[#EDF5F7] flex items-center justify-center text-[#6B7F88] hover:bg-[#EDF5F7] transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <p className="text-xs text-[#9AADB5] font-medium">Step {step + 1} of {STEPS.length}</p>
          <div className="flex gap-1 mt-1.5">
            {STEPS.map((_, i) => (
              <div key={i} className={cn("h-1 flex-1 rounded-full transition-all duration-300", i <= step ? "bg-[#7B9EA8]" : "bg-[#EDF5F7]")} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pb-4">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div key={step} custom={dir} initial={{ x: dir * 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: dir * -50, opacity: 0 }} transition={{ type: "spring", stiffness: 350, damping: 32 }}>
              <h2 className="text-xl font-semibold text-[#3D4A52] mb-5 mt-2">{STEPS[step]}</h2>
              {step === 0 && <Step0 fn={entry.overallFunction} onFn={(v) => setEntry((e) => ({ ...e, overallFunction: v }))} repeat={entry.canRepeatTomorrow} onRepeat={(v) => setEntry((e) => ({ ...e, canRepeatTomorrow: v }))} />}
              {step === 1 && <Step1 symptoms={entry.symptoms} onChange={setSymptom} />}
              {step === 2 && <Step2 work={entry.work} onChange={setWork} />}
              {step === 3 && <Step3 adl={entry.adl} onChange={setAdl} />}
              {step === 4 && <Step4 challenge={entry.biggestChallenge} notes={entry.notes} onChallenge={(v) => setEntry((e) => ({ ...e, biggestChallenge: v }))} onNotes={(v) => setEntry((e) => ({ ...e, notes: v }))} />}
              {step === 5 && <Step5 entry={entry} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="px-4 pb-10 pt-3 bg-[#FAF8F4]/80 backdrop-blur-sm border-t border-[#EDF5F7]">
        <Button onClick={goNext} className="w-full h-14 rounded-2xl text-base font-semibold bg-[#7B9EA8] hover:bg-[#6a8d97]">
          {step === STEPS.length - 1 ? <><Check size={18} className="mr-2" /> Save check-in</> : <>Continue <ArrowRight size={18} className="ml-2" /></>}
        </Button>
      </div>
    </div>
  );
}

function Step0({ fn, onFn, repeat, onRepeat }: { fn: number; onFn: (v: number) => void; repeat: "yes"|"maybe"|"no"; onRepeat: (v: "yes"|"maybe"|"no") => void }) {
  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-[#6B7F88] mb-3">Overall functional capacity today (1 = barely functional, 10 = full capacity)</p>
        <ScalePicker value={fn} onChange={onFn} lowLabel="Barely functional" highLabel="Full capacity" />
      </div>
      <div>
        <p className="text-sm font-medium text-[#6B7F88] mb-3">Could you repeat today's level of activity tomorrow?</p>
        <TriChoicePicker value={repeat} onChange={onRepeat} options={[{value:"yes",label:"Yes",color:"#8FA68B"},{value:"maybe",label:"Maybe",color:"#7B9EA8"},{value:"no",label:"No, need rest",color:"#C4956A"}]} />
      </div>
    </div>
  );
}

function Step1({ symptoms, onChange }: { symptoms: SymptomData; onChange: (k: keyof SymptomData, v: number) => void }) {
  const fields: Array<{ key: keyof SymptomData; label: string; low: string; high: string }> = [
    { key: "fatigue", label: "Fatigue", low: "None", high: "Severe" },
    { key: "brainFog", label: "Brain fog / cognitive impairment", low: "Clear", high: "Dense fog" },
    { key: "pain", label: "Pain / physical discomfort", low: "None", high: "Severe" },
    { key: "mood", label: "Mood / stress", low: "Calm", high: "Very distressed" },
  ];
  return (
    <div className="space-y-6">
      {fields.map((f) => (
        <div key={f.key}>
          <p className="text-sm font-medium text-[#3D4A52] mb-3">{f.label}</p>
          <ScalePicker value={symptoms[f.key]} onChange={(v) => onChange(f.key, v)} lowLabel={f.low} highLabel={f.high} />
        </div>
      ))}
    </div>
  );
}

function Step2({ work, onChange }: { work: WorkData; onChange: (k: keyof WorkData, v: WorkData[keyof WorkData]) => void }) {
  const workToggles: Array<{ key: keyof WorkData; label: string }> = [
    { key: "lateStart", label: "Late start" }, { key: "missedMeetings", label: "Missed meetings" },
    { key: "recoveryAfterWork", label: "Recovery after work" }, { key: "neededAccommodations", label: "Needed accommodations" },
    { key: "workedFromBed", label: "Worked from bed" }, { key: "taskAbandonment", label: "Abandoned tasks" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <HourCounter label="Hours attempted" value={work.hoursAttempted} onChange={(v) => onChange("hoursAttempted", v)} />
        <HourCounter label="Hours completed" value={work.hoursCompleted} max={work.hoursAttempted} onChange={(v) => onChange("hoursCompleted", Math.min(v, work.hoursAttempted))} />
      </div>
      <div>
        <p className="text-sm font-medium text-[#6B7F88] mb-3">Did work worsen your symptoms?</p>
        <TriChoicePicker value={work.worsenedSymptoms} onChange={(v) => onChange("worsenedSymptoms", v)} options={[{value:"yes",label:"Yes",color:"#C4956A"},{value:"no",label:"No",color:"#8FA68B"},{value:"didnt-work",label:"Didn't work",color:"#7B9EA8"}]} />
      </div>
      <div>
        <p className="text-sm font-medium text-[#6B7F88] mb-3">Work impact (select all that apply)</p>
        <div className="grid grid-cols-2 gap-2">
          {workToggles.map((t) => (
            <ToggleChip key={t.key} label={t.label} active={work[t.key] as boolean} onToggle={(v) => onChange(t.key, v)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Step3({ adl, onChange }: { adl: ADLData; onChange: (k: keyof ADLData, v: boolean) => void }) {
  const adls: Array<{ key: keyof ADLData; label: string; emoji: string }> = [
    { key: "showered", label: "Showered / groomed", emoji: "🚿" },
    { key: "cooked", label: "Cooked / prepared food", emoji: "🍳" },
    { key: "cleaned", label: "Cleaned / tidied", emoji: "🧹" },
    { key: "leftHouse", label: "Left the house", emoji: "🚪" },
    { key: "attendedAppointment", label: "Attended appointment", emoji: "📋" },
    { key: "managedMedications", label: "Managed medications", emoji: "💊" },
  ];
  return (
    <div>
      <p className="text-sm text-[#6B7F88] mb-4">Which activities of daily living did you manage today?</p>
      <div className="grid grid-cols-2 gap-3">
        {adls.map((a) => (
          <button key={a.key} onClick={() => onChange(a.key, !adl[a.key])} className={cn("flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all", adl[a.key] ? "border-[#7B9EA8] bg-[#EDF5F7]" : "border-[#EDF5F7] bg-white hover:border-[#C8DDE3]")}>
            <span className="text-xl">{a.emoji}</span>
            <span className={cn("text-sm font-medium leading-tight", adl[a.key] ? "text-[#3D4A52]" : "text-[#9AADB5]")}>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Step4({ challenge, notes, onChallenge, onNotes }: { challenge: string; notes: string; onChallenge: (v: string) => void; onNotes: (v: string) => void }) {
  return (
    <div className="space-y-5">
      <div>
        <label className="text-sm font-medium text-[#3D4A52] block mb-2">Biggest challenge today</label>
        <Input value={challenge} onChange={(e) => onChallenge(e.target.value)} placeholder="e.g. Brain fog hit at 2pm, couldn't finish report…" className="bg-white" />
      </div>
      <div>
        <label className="text-sm font-medium text-[#3D4A52] block mb-2">Additional notes <span className="text-[#9AADB5] font-normal">(optional)</span></label>
        <Textarea value={notes} onChange={(e) => onNotes(e.target.value)} placeholder="Anything else worth noting — triggers, patterns, how you felt…" className="bg-white" rows={4} />
      </div>
    </div>
  );
}

function Step5({ entry }: { entry: CheckInEntry }) {
  const adlCount = Object.values(entry.adl).filter(Boolean).length;
  const workFlags = [entry.work.lateStart && "Late start", entry.work.missedMeetings && "Missed meetings", entry.work.recoveryAfterWork && "Recovery needed", entry.work.neededAccommodations && "Used accommodations", entry.work.workedFromBed && "Worked from bed", entry.work.taskAbandonment && "Abandoned tasks"].filter(Boolean) as string[];
  const repeatLabel = { yes: "Yes", maybe: "Maybe", no: "Need rest" }[entry.canRepeatTomorrow];
  const repeatColor = { yes: "#8FA68B", maybe: "#7B9EA8", no: "#C4956A" }[entry.canRepeatTomorrow];
  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7F88]">Review your check-in before saving.</p>
      <div className="bg-white rounded-2xl border border-[#EDF5F7] overflow-hidden">
        <ReviewRow label="Overall function" value={`${entry.overallFunction}/10`} />
        <ReviewRow label="Can repeat tomorrow" value={repeatLabel} valueColor={repeatColor} />
        <ReviewRow label="Fatigue" value={`${entry.symptoms.fatigue}/10`} />
        <ReviewRow label="Brain fog" value={`${entry.symptoms.brainFog}/10`} />
        <ReviewRow label="Pain" value={`${entry.symptoms.pain}/10`} />
        <ReviewRow label="Mood/stress" value={`${entry.symptoms.mood}/10`} />
        <ReviewRow label="Hours attempted" value={String(entry.work.hoursAttempted)} />
        <ReviewRow label="Hours completed" value={String(entry.work.hoursCompleted)} />
        <ReviewRow label="Work worsened symptoms" value={entry.work.worsenedSymptoms === "didnt-work" ? "Didn't work" : entry.work.worsenedSymptoms} />
        <ReviewRow label="ADLs completed" value={`${adlCount}/6`} />
        {workFlags.length > 0 && <ReviewRow label="Work impacts" value={workFlags.join(", ")} />}
        {entry.biggestChallenge && <ReviewRow label="Biggest challenge" value={entry.biggestChallenge} />}
      </div>
    </div>
  );
}

function ReviewRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div className="flex justify-between items-center px-4 py-3 border-b border-[#F5F9FA] last:border-0">
      <span className="text-sm text-[#6B7F88]">{label}</span>
      <span className="text-sm font-medium text-[#3D4A52]" style={valueColor ? { color: valueColor } : {}}>{value}</span>
    </div>
  );
}

function ToggleChip({ label, active, onToggle }: { label: string; active: boolean; onToggle: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onToggle(!active)} className={cn("px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-all border-2", active ? "bg-[#EDF5F7] border-[#7B9EA8] text-[#3D4A52]" : "bg-white border-[#EDF5F7] text-[#9AADB5] hover:border-[#C8DDE3]")} style={{ minHeight: 44 }}>
      {label}
    </button>
  );
}

function TriChoicePicker<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: string; color: string }> }) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} className="flex-1 py-3 rounded-xl text-sm font-medium transition-all border-2" style={value === o.value ? { background: o.color + "22", borderColor: o.color, color: o.color } : { background: "white", borderColor: "#EDF5F7", color: "#9AADB5" }}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function HourCounter({ label, value, max = 24, onChange }: { label: string; value: number; max?: number; onChange: (v: number) => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EDF5F7] p-4">
      <p className="text-xs text-[#9AADB5] font-medium mb-3">{label}</p>
      <div className="flex items-center gap-3 justify-between">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className="w-9 h-9 rounded-lg bg-[#F0F6F8] flex items-center justify-center text-[#6B7F88] hover:bg-[#C8DDE3] transition-colors"><Minus size={14} /></button>
        <span className="text-2xl font-bold text-[#3D4A52] tabular-nums">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} className="w-9 h-9 rounded-lg bg-[#F0F6F8] flex items-center justify-center text-[#6B7F88] hover:bg-[#C8DDE3] transition-colors"><Plus size={14} /></button>
      </div>
    </div>
  );
}
