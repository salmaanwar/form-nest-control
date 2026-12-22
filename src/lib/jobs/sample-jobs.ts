import type { Answers } from "@/lib/forms/answers";
import { shiftIso, todayIso } from "@/lib/forms/versions";
import type { Job, JobForm } from "./types";

/* Sample data for the demo. Open jobs move with today's date, so every form state can always be seen. */

const CLEAN = (key: string): Answers => ({
  [`${key}-operating`]: "Yes",
  [`${key}-power`]: "412",
  [`${key}-alarm`]: "Normal",
  [`${key}-checks`]: ["Antenna inspection", "Cable connections", "Cooling fans"],
  [`${key}-condition`]: "4",
  [`${key}-remarks`]: "All checks normal.",
  [`${key}-calibration`]: "2026-08-28",
  [`${key}-time`]: "09:15",
});

const open = (formId: string): JobForm => ({ formId, version: 1, submittedAt: "", answers: {} });
const sent = (formId: string, submittedAt: string, answers: Answers): JobForm => ({
  formId,
  version: 1,
  submittedAt,
  answers,
});

const DME = {
  location: "CPS > Alawdami Airport",
  category: "NAVAIDS",
  systemType: "DME",
  systemModel: "Thales DME 435",
  assetId: "DWMD",
  description: "THALES DME 435",
};
const DVOR = {
  location: "ABHA > Abha Airport",
  category: "NAVAIDS",
  systemType: "DVOR",
  systemModel: "",
  assetId: "ABDV",
  description: "DVOR",
};
const ILS = {
  location: "KAIA > King Abdulaziz Intl Airport",
  category: "NAVAIDS",
  systemType: "ILS",
  systemModel: "Thales ILS 420",
  assetId: "KAIL",
  description: "THALES ILS 420",
};

export function sampleJobs(): Job[] {
  const today = todayIso();
  const at = (days: number, time: string) => `${shiftIso(today, days)}T${time}`;
  return [
    {
      pm: "2026002760",
      location: "HARADH > Haradh Station",
      category: "POWER",
      systemType: "Generator",
      systemModel: "",
      assetId: "HRGN",
      description: "GENERATOR",
      type: "Semi-annual Maintenance",
      start: at(6, "09:00"),
      end: at(6, "11:00"),
      completed: false,
      forms: [],
    },
    {
      pm: "2026002752",
      ...ILS,
      type: "Weekly Maintenance",
      start: at(4, "08:00"),
      end: at(4, "14:00"),
      completed: false,
      forms: [],
    },
    {
      pm: "2026002742",
      ...DME,
      type: "Monthly Maintenance",
      start: at(2, "09:00"),
      end: at(2, "13:00"),
      completed: false,
      forms: [open("dme-monthly"), open("dme-antenna")],
    },
    {
      pm: "2026002731",
      ...DME,
      type: "Monthly Maintenance",
      start: at(-1, "09:00"),
      end: at(1, "13:00"),
      completed: false,
      forms: [open("dme-monthly"), open("dme-antenna")],
    },
    {
      pm: "2026002718",
      ...DVOR,
      type: "Monthly Maintenance",
      start: at(-3, "09:00"),
      end: at(-3, "12:00"),
      completed: false,
      forms: [open("dvor-monthly")],
    },
    {
      pm: "2026002688",
      ...DVOR,
      type: "Monthly Maintenance",
      start: "2026-10-08T09:00",
      end: "2026-10-08T12:00",
      completed: true,
      forms: [sent("dvor-monthly", "2026-10-11T10:20", CLEAN("dvor"))],
    },
    {
      pm: "2026002674",
      ...DME,
      type: "Monthly Maintenance",
      start: "2026-10-05T09:00",
      end: "2026-10-05T13:00",
      completed: true,
      forms: [sent("dme-monthly", "2026-10-05T12:10", CLEAN("dme")), open("dme-antenna")],
    },
    {
      pm: "2026002625",
      ...DME,
      type: "Monthly Maintenance",
      start: "2026-10-02T09:00",
      end: "2026-10-02T13:00",
      completed: true,
      forms: [
        sent("dme-monthly", "2026-10-02T11:05", {
          ...CLEAN("dme"),
          "dme-operating": "No",
          "dme-fault": "One cooling fan stopped. Replaced it and tested the transmitter.",
          "dme-alarm": "Warning",
        }),
      ],
    },
    {
      pm: "2026002540",
      ...DME,
      type: "Monthly Maintenance",
      start: "2026-09-02T09:00",
      end: "2026-09-02T13:00",
      completed: true,
      forms: [sent("dme-monthly", "2026-09-02T11:40", CLEAN("dme"))],
    },
  ];
}
