import { CheckInEntry } from "@/types";
import { format, subDays } from "date-fns";

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return ((s >>> 0) / 0xffffffff);
  };
}

export function generateSampleData(): CheckInEntry[] {
  const rand = seededRandom(42);
  const entries: CheckInEntry[] = [];
  const today = new Date();
  const baseFn = [5,5,4,3,2,2,3,4,5,6,5,4,3,2,2,3,4,5,5,6,5,4,4,3,2,3,4,5,5,6];

  for (let i = 29; i >= 0; i--) {
    const date = subDays(today, i + 1);
    const dateStr = format(date, "yyyy-MM-dd");
    const dayIdx = 29 - i;
    const fn = Math.max(1, Math.min(10, baseFn[dayIdx] + Math.round((rand() - 0.5) * 2)));
    const isCrash = fn <= 3;
    const isGoodDay = fn >= 6;
    const fatigue = Math.max(1, Math.min(10, 11 - fn + Math.round((rand() - 0.5) * 2)));
    const brainFog = Math.max(1, Math.min(10, isCrash ? 8 + Math.round(rand() * 2) : Math.max(2, 9 - fn + Math.round((rand() - 0.5) * 2))));
    const pain = Math.max(1, Math.min(10, isCrash ? 7 + Math.round(rand() * 2) : Math.max(1, 8 - fn + Math.round((rand() - 0.5) * 2))));
    const mood = Math.max(1, Math.min(10, fn + Math.round((rand() - 0.5) * 3)));
    const canRepeat: Array<"yes" | "maybe" | "no"> = isGoodDay ? ["yes", "maybe"] : isCrash ? ["no", "no", "maybe"] : ["maybe", "no"];
    const hoursAttempted = isCrash ? Math.round(rand() * 2) : isGoodDay ? 6 + Math.round(rand() * 2) : 3 + Math.round(rand() * 3);
    const hoursCompleted = Math.max(0, Math.min(hoursAttempted, Math.round(hoursAttempted * (0.3 + rand() * 0.6))));
    const challenges = isCrash
      ? ["Couldn't get out of bed", "Severe pain flare", "Complete cognitive shutdown", "Sensory overload"]
      : isGoodDay
      ? ["Pacing myself", "Avoiding overexertion", "Managing energy budget"]
      : ["Brain fog mid-task", "Fatigue hit at 2pm", "Pain distracted focus", "Couldn't finish emails"];

    entries.push({
      date: dateStr,
      overallFunction: fn,
      symptoms: { fatigue, brainFog, pain, mood },
      canRepeatTomorrow: canRepeat[Math.floor(rand() * canRepeat.length)],
      work: {
        hoursAttempted,
        hoursCompleted,
        worsenedSymptoms: hoursAttempted === 0 ? "didnt-work" : (rand() > 0.4 && !isGoodDay ? "yes" : rand() > 0.7 ? "no" : "didnt-work") as "yes" | "no" | "didnt-work",
        lateStart: !isGoodDay && rand() > 0.4,
        missedMeetings: isCrash || rand() > 0.7,
        recoveryAfterWork: !isGoodDay && rand() > 0.3,
        neededAccommodations: rand() > 0.5,
        workedFromBed: isCrash || rand() > 0.7,
        taskAbandonment: !isGoodDay && rand() > 0.45,
      },
      adl: {
        showered: !isCrash || rand() > 0.6,
        cooked: isGoodDay || rand() > 0.55,
        cleaned: isGoodDay && rand() > 0.4,
        leftHouse: isGoodDay && rand() > 0.5,
        attendedAppointment: rand() > 0.85,
        managedMedications: rand() > 0.2,
      },
      biggestChallenge: challenges[Math.floor(rand() * challenges.length)],
      notes: isCrash ? "Really rough day. Tried to rest." : isGoodDay ? "Better than usual. Careful not to overdo it." : "",
      timestamp: date.getTime(),
    });
  }
  return entries;
}

export const sampleData = generateSampleData();
