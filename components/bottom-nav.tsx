"use client";
import React from "react";
import { Home, Activity, FileText, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type View = "home" | "checkin" | "trends" | "export";

interface BottomNavProps {
  current: string;
  onChange: (v: View) => void;
  hasTodayEntry?: boolean;
}

export function BottomNav({ current, onChange, hasTodayEntry = false }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-5 px-4 pointer-events-none">
      <nav className="pointer-events-auto flex items-center gap-1 px-4 py-2 rounded-3xl bg-white/90 backdrop-blur-md shadow-lg border border-[#EDF5F7]" style={{ minWidth: 320, maxWidth: 400 }}>
        <NavItem icon={<Home size={20} />} label="Home" active={current === "home"} onClick={() => onChange("home")} />
        <NavItem icon={<Activity size={20} />} label="Trends" active={current === "trends"} onClick={() => onChange("trends")} />
        <div className="relative flex flex-col items-center -mt-5 mx-1">
          <button
            onClick={() => onChange("checkin")}
            className={cn("w-14 h-14 rounded-full flex items-center justify-center shadow-md transition-all", "bg-[#7B9EA8] text-white hover:bg-[#6a8d97] active:scale-95", current === "checkin" && "ring-2 ring-[#7B9EA8] ring-offset-2")}
            aria-label="Log today"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
          {!hasTodayEntry && <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-amber-400 border-2 border-white" />}
          <span className="text-[10px] text-[#9AADB5] mt-1 font-medium">Log</span>
        </div>
        <NavItem icon={<FileText size={20} />} label="Summary" active={current === "export"} onClick={() => onChange("export")} />
        <div className="w-10" />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-colors min-w-[56px]", active ? "text-[#7B9EA8]" : "text-[#9AADB5] hover:text-[#6B7F88]")}>
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
