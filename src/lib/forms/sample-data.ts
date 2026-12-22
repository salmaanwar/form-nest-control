import { createField } from "./fields";
import type { FormField, FormItem, FormTemplate } from "./types";

/* Sample data for the demo. Nothing here comes from a real site. */

export const SYSTEM_MODELS: Record<string, string[]> = {
  DME: ["Thales DME 415", "Thales DME 435"],
  DVOR: ["Thales DVOR 432"],
  ILS: ["Thales ILS 420"],
  Generator: ["Generator model A", "Generator model B"],
  "Navigation Lights": ["Navigation light model A"],
  Radar: ["Radar model A"],
};
export const SYSTEM_TYPES = Object.keys(SYSTEM_MODELS);
export const MAINTENANCE_TYPES = ["Preventive maintenance", "Corrective maintenance"];

const loose = (field: FormField): FormItem => ({ kind: "field", field });
const section = (id: string, name: string, fields: FormField[]): FormItem => ({
  kind: "section",
  section: { id, name, fields },
});

const checklist = (key: string, unitName: string): FormItem[] => [
  loose(
    createField("yesno", {
      id: `${key}-operating`,
      label: `Is the ${unitName} operating normally?`,
      required: true,
      followUp: {
        answer: "No",
        field: createField("long", {
          id: `${key}-fault`,
          label: "Describe the fault and the action taken",
          required: true,
        }),
      },
    }),
  ),
  section(`${key}-s1`, "Transmitter checks", [
    createField("number", {
      id: `${key}-power`,
      label: "Transmitter output power",
      required: true,
      min: "0",
      max: "1000",
      unit: "W",
    }),
    createField("single", {
      id: `${key}-alarm`,
      label: "Monitor alarm status",
      required: true,
      options: ["Normal", "Warning", "Alarm"],
    }),
    createField("multi", {
      id: `${key}-checks`,
      label: "Checks completed",
      options: ["Antenna inspection", "Cable connections", "Cooling fans", "Battery backup"],
    }),
  ]),
  section(`${key}-s2`, "Condition and photos", [
    createField("scale", {
      id: `${key}-condition`,
      label: "Overall equipment condition",
      startLabel: "Poor",
      endLabel: "Excellent",
    }),
    createField("file", {
      id: `${key}-photo`,
      label: "Photo of the front panel",
      help: "One photo of the transmitter front panel.",
    }),
    createField("long", { id: `${key}-remarks`, label: "Remarks", maxChars: "500" }),
  ]),
  section(`${key}-s3`, "Calibration and site", [
    createField("date", {
      id: `${key}-calibration`,
      label: "Date of the last calibration",
      required: true,
    }),
    createField("time", { id: `${key}-time`, label: "Time on site" }),
  ]),
];

const BLOCKS = {
  completion: "blocks",
  afterDays: 3,
  opens: "on",
  openDays: 5,
  overdue: false,
  overdueDays: 2,
} as const;

export const SAMPLE_FORMS: FormTemplate[] = [
  {
    id: "dvor-monthly",
    name: "DVOR Monthly PM Checklist",
    systemType: "DVOR",
    maintenanceType: "Preventive maintenance",
    systemModel: "Thales DVOR 432",
    assignedJobs: 4,
    settings: { ...BLOCKS },
    versions: [
      {
        number: 1,
        start: "2026-11-01",
        end: "",
        submissions: 0,
        items: checklist("dvor", "transmitter"),
      },
    ],
  },
  {
    id: "dme-monthly",
    name: "DME Monthly PM Checklist",
    systemType: "DME",
    maintenanceType: "Preventive maintenance",
    systemModel: "Thales DME 435",
    assignedJobs: 6,
    settings: {
      completion: "after",
      afterDays: 3,
      opens: "duration",
      openDays: 5,
      overdue: true,
      overdueDays: 2,
    },
    versions: [
      {
        number: 1,
        start: "2026-08-20",
        end: "",
        submissions: 1,
        items: checklist("dme", "transmitter"),
      },
    ],
  },
  {
    id: "dme-antenna",
    name: "DME Antenna Photo Log",
    systemType: "DME",
    maintenanceType: "Preventive maintenance",
    systemModel: "Thales DME 435",
    assignedJobs: 6,
    settings: { ...BLOCKS, completion: "optional", opens: "before" },
    versions: [
      {
        number: 1,
        start: "2026-08-20",
        end: "2026-12-31",
        submissions: 0,
        items: [
          loose(
            createField("file", {
              id: "ant-photo",
              label: "Photo of the antenna",
              required: true,
            }),
          ),
          loose(createField("date", { id: "ant-date", label: "Date of the photo" })),
          loose(createField("short", { id: "ant-note", label: "Note", maxChars: "120" })),
        ],
      },
    ],
  },
  {
    id: "site-safety",
    name: "Site Safety Walkthrough",
    systemType: "DME",
    maintenanceType: "Preventive maintenance",
    systemModel: "Thales DME 435",
    assignedJobs: 0,
    settings: { ...BLOCKS, completion: "optional", opens: "before" },
    versions: [
      {
        number: 1,
        start: "2026-03-01",
        end: "2026-10-31",
        submissions: 0,
        items: [
          loose(
            createField("yesno", {
              id: "safe-access",
              label: "Is the site access clear?",
              required: true,
            }),
          ),
          loose(
            createField("multi", {
              id: "safe-ppe",
              label: "Protective equipment used",
              options: ["Helmet", "Gloves", "Safety shoes"],
            }),
          ),
        ],
      },
    ],
  },
];
