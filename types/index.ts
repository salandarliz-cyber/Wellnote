export type ViewType = "onboarding" | "home" | "checkin" | "trends" | "export";

export interface SymptomData {
  fatigue: number;
  brainFog: number;
  pain: number;
  mood: number;
}

export interface WorkData {
  hoursAttempted: number;
  hoursCompleted: number;
  worsenedSymptoms: "yes" | "no" | "didnt-work";
  lateStart: boolean;
  missedMeetings: boolean;
  recoveryAfterWork: boolean;
  neededAccommodations: boolean;
  workedFromBed: boolean;
  taskAbandonment: boolean;
}

export interface ADLData {
  showered: boolean;
  cooked: boolean;
  cleaned: boolean;
  leftHouse: boolean;
  attendedAppointment: boolean;
  managedMedications: boolean;
}

export interface CheckInEntry {
  date: string;
  overallFunction: number;
  symptoms: SymptomData;
  canRepeatTomorrow: "yes" | "maybe" | "no";
  work: WorkData;
  adl: ADLData;
  biggestChallenge: string;
  notes: string;
  timestamp: number;
}
