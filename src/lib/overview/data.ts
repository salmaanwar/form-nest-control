/* Sample data only: made-up PM jobs of 2027 with their forms. NOW is the pretend "today". All times are UTC. */
export const HOUR = 36e5;
export const DAY = 24 * HOUR;
const at = (y: number, m: number, d: number, h = 0) => Date.UTC(y, m - 1, d, h);
export const NOW = at(2027, 7, 18, 10);
const LAUNCH = at(2027, 1, 7);

interface Template {
  name: string;
  system: string;
  /** Leave out when the form is used for every maintenance type. */
  maintenance?: string;
  completion: "blocks" | "after" | "optional";
  afterDays?: number;
  opens: "on" | "before" | "duration";
  openDays?: number;
  overdueDays?: number;
  /** No longer used from this day on. */
  until?: number;
  /** How often it is late. */
  late: number;
}

const TEMPLATES: Template[] = [
  {
    name: "DVOR Monthly PM Checklist",
    system: "DVOR",
    maintenance: "Monthly",
    completion: "blocks",
    opens: "on",
    late: 0.3,
  },
  {
    name: "DVOR Weekly Readings",
    system: "DVOR",
    maintenance: "Weekly",
    completion: "after",
    afterDays: 2,
    opens: "on",
    late: 0.16,
  },
  {
    name: "DME Antenna Photo Log",
    system: "DME",
    completion: "optional",
    opens: "duration",
    openDays: 5,
    overdueDays: 2,
    until: at(2027, 8, 2),
    late: 0.36,
  },
  {
    name: "DME Monthly PM Checklist",
    system: "DME",
    maintenance: "Monthly",
    completion: "after",
    afterDays: 3,
    opens: "on",
    late: 0.2,
  },
  {
    name: "ILS Weekly PM Checklist",
    system: "ILS",
    maintenance: "Weekly",
    completion: "blocks",
    opens: "before",
    late: 0.15,
  },
  {
    name: "ILS Localizer Antenna Check",
    system: "ILS",
    maintenance: "Monthly",
    completion: "blocks",
    opens: "duration",
    openDays: 5,
    overdueDays: 2,
    late: 0.3,
  },
  {
    name: "Generator Load Test Sheet",
    system: "Generator",
    maintenance: "Monthly",
    completion: "after",
    afterDays: 2,
    opens: "on",
    late: 0.14,
  },
  {
    name: "Generator Fuel Log",
    system: "Generator",
    completion: "after",
    afterDays: 1,
    opens: "on",
    late: 0.24,
  },
  {
    name: "AWOS Weekly Inspection",
    system: "AWOS",
    maintenance: "Weekly",
    completion: "after",
    afterDays: 2,
    opens: "on",
    late: 0.2,
  },
  {
    name: "Site Safety Checklist",
    system: "MSSR-S",
    completion: "blocks",
    opens: "before",
    late: 0.07,
  },
  {
    name: "Radar Site Readiness",
    system: "MSSR-S",
    completion: "blocks",
    opens: "duration",
    openDays: 3,
    late: 0.22,
  },
  {
    name: "Radar Site Photos",
    system: "MSSR-S",
    maintenance: "Monthly",
    completion: "optional",
    opens: "before",
    late: 0.42,
  },
  {
    name: "Generator Site Photos",
    system: "Generator",
    completion: "optional",
    opens: "before",
    late: 0.35,
  },
  {
    name: "DVOR Cabinet Photos",
    system: "DVOR",
    maintenance: "Weekly",
    completion: "optional",
    opens: "before",
    late: 0.3,
  },
];

const SYSTEMS = ["DME", "DVOR", "Generator", "ILS", "AWOS", "VOR", "MSSR-S"];
const CATEGORIES: Record<string, string> = {
  DME: "Navaids",
  DVOR: "Navaids",
  ILS: "Navaids",
  VOR: "Navaids",
  "MSSR-S": "Radar",
  Generator: "Environment",
  AWOS: "Meteorology",
};
const SECTORS = [
  "Headquarter",
  "Western Province Sector",
  "Central Province Sector",
  "Eastern Province Sector",
  "Southern Province Sector",
  "Northern Province Sector",
  "GDC",
];

export interface OverviewForm {
  template: Template;
  job: OverviewJob;
  opens: number;
  due: number | null;
  submitted: number | null;
}

export interface OverviewJob {
  pm: string;
  system: string;
  category: string;
  maintenance: string;
  sector: string;
  start: number;
  end: number;
  status: "Active" | "Completed" | "Canceled" | "Postponed";
  completedAt: number;
  forms: OverviewForm[];
}

/** The same numbers on every visit. */
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeJobs(): OverviewJob[] {
  const random = seededRandom(7966);
  const jobs: OverviewJob[] = [];
  let number = 2101;
  for (let day = at(2027, 1, 8); day < at(2027, 8, 8); day += DAY) {
    for (let k = 0; k < 3; k++) {
      const system = SYSTEMS[Math.floor(random() * SYSTEMS.length)] ?? "DME";
      const maintenance = random() < 0.52 ? "Weekly" : random() < 0.85 ? "Monthly" : "Yearly";
      const start = day + 9 * HOUR;
      const extraDays = { Weekly: 0, Monthly: 1, Yearly: 3 }[maintenance] ?? 0;
      const end = start + extraDays * DAY + 8 * HOUR;
      const chance = random();
      const pm = `PM 2027${String(number++).padStart(6, "0")}`;
      const job: OverviewJob = {
        pm,
        system,
        category: CATEGORIES[system] ?? "",
        maintenance,
        sector: SECTORS[(number * 5) % 7] ?? "",
        start,
        end,
        status: chance < 0.03 ? "Canceled" : chance < 0.06 ? "Postponed" : "Active",
        completedAt: 0,
        forms: [],
      };
      job.forms = TEMPLATES.filter(
        (t) =>
          t.system === system &&
          (!t.maintenance || t.maintenance === maintenance) &&
          (!t.until || start < t.until),
      ).map((template) => {
        const { opens: rule, completion, openDays = 0, overdueDays, afterDays = 0 } = template;
        const opens =
          rule === "on"
            ? start
            : rule === "duration"
              ? start - openDays * DAY
              : Math.max(LAUNCH, start - 21 * DAY);
        const due =
          rule === "duration"
            ? overdueDays
              ? opens + overdueDays * DAY
              : start
            : completion === "blocks"
              ? end
              : completion === "after"
                ? end + afterDays * DAY
                : null;
        const reference = due ?? end;
        const late = random() < template.late * (1.75 - new Date(day).getUTCMonth() * 0.13);
        const submitted = late
          ? reference + (0.4 + random() * 15) * DAY
          : Math.max(opens + HOUR, reference - (0.05 + random() * 0.9) * DAY);
        const never =
          day > NOW - 40 * DAY && completion === "optional" && late && (!due || number % 3 !== 0);
        return {
          template,
          job,
          opens,
          due,
          submitted: !never && submitted <= NOW && job.status === "Active" ? submitted : null,
        };
      });
      const required = job.forms.filter((f) => f.template.completion === "blocks");
      if (
        job.status === "Active" &&
        end < NOW &&
        required.every((f) => f.submitted) &&
        random() < 0.95
      ) {
        job.status = "Completed";
        job.completedAt = Math.min(
          NOW - 2 * HOUR,
          Math.max(end + HOUR, ...required.map((f) => (f.submitted ?? 0) + HOUR)),
        );
      }
      jobs.push(job);
    }
  }
  return jobs;
}

export const FORMS = makeJobs().flatMap((j) => j.forms);

/** Earlier years, for On-time rate by month only: forms due and forms on time, January to December. */
export const PAST: Record<string, [due: number, onTime: number][]> = {
  2026: [
    [71, 44],
    [66, 42],
    [80, 50],
    [75, 49],
    [82, 52],
    [78, 53],
    [84, 55],
    [79, 54],
    [76, 50],
    [88, 60],
    [81, 56],
    [73, 49],
  ],
  2025: [
    [58, 30],
    [55, 31],
    [63, 34],
    [60, 35],
    [67, 37],
    [62, 36],
    [70, 43],
    [66, 39],
    [64, 40],
    [72, 44],
    [69, 43],
    [61, 37],
  ],
};
