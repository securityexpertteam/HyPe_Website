import { useState } from "react";
import {
  AdminActionSurveyInput,
  createAdminActionSurveyEvent,
} from "../config/auth";
import {
  AdminSurveyActionField,
  AdminSurveyActionPage,
  AdminSurveyActionSection,
  AdminSurveyActionTextarea,
} from "./AdminSurveyActionPage";

type SurveyDraft = {
  responseCap: string;
  eventType: "health" | "wealth" | "all";
  minAge: string;
  maxAge: string;
  city: string;
  area: string;
  state: string;
  country: string;
  genderFilter: string;
  cityFilter: string;
  areaFilter: string;
  stateFilter: string;
  countryFilter: string;
  bloodTypeFilter: string;
  healthFields: string;
  wealthFields: string;
  notes: string;
};

const initialDraft: SurveyDraft = {
  responseCap: "3",
  eventType: "all",
  minAge: "",
  maxAge: "",
  city: "",
  area: "",
  state: "",
  country: "",
  genderFilter: "all",
  cityFilter: "all",
  areaFilter: "all",
  stateFilter: "all",
  countryFilter: "all",
  bloodTypeFilter: "all",
  healthFields: [
    "gender", "maritalStatus", "bloodType", "weight", "height", "waist",
    "smokingHabit", "alcoholHabit", "conditions", "medications", "allergies",
    "dietPreference", "healthGoals", "hobbies", "foodHobbies",
    "todayHealthMetricsDetails", "currentLocation", "profession", "deviceType",
  ].join(", "),
  wealthFields: [
    "primaryMoneySource", "secondaryIncomeSource", "monthlySalary", "totalBalance",
    "totalSpending", "termInsurance", "healthInsurance", "pension",
    "emergencyFundBalance", "emergencyFundMonths", "currency", "financialGoals",
    "currentLocation", "profession", "deviceType",
  ].join(", "),
  notes: "",
};

const forbiddenFieldNames = new Set([
  "email",
  "phone",
  "firstname",
  "lastname",
  "name",
  "passwordhash",
]);

const alwaysIncludedHealthFields = [
  "healthGoals", "hobbies", "foodHobbies", "gender", "personalityType", "childrenCount",
  "boyChildrenCount", "girlChildrenCount", "waist", "bmi", "disability",
  "mentalHealthIssues", "medicationStartDays", "medicationStartDate",
  "medicationStartedFromDiagnosis", "diseaseStageNow", "diseaseProgressSinceDate",
  "whatImprovedCondition", "whatWorsenedCondition", "pregnancyStatus", "smokingHabit",
  "alcoholHabit", "tobaccoPanHabit", "majorAchievement", "todayLogMissedReason",
  "healthGoalPreferences", "lastCheckup", "deviceType",
];

const alwaysIncludedWealthFields = [
  "financialGoals", "primaryMoneySource", "secondaryIncomeSource", "termInsurance",
  "digitalWillingness", "healthInsurance", "pension", "emergencyFundBalance",
  "emergencyFundMonths", "loans", "cashFlow", "profession", "deviceType",
];

const parseCommaSeparated = (value: string) =>
  Array.from(new Set(value.split(",").map((item) => item.trim()).filter(Boolean)));

const parseFilter = (value: string): "all" | string[] => {
  const entries = parseCommaSeparated(value).filter((entry) => entry.toLowerCase() !== "all");
  return entries.length ? entries : "all";
};

const optionalValue = (value: string) => value.trim() || undefined;

const makeEventID = () =>
  `admin_survey_web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export default function AdminSurveySetupPage() {
  const [draft, setDraft] = useState(initialDraft);
  const update = <K extends keyof SurveyDraft>(key: K, value: SurveyDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const buildPayload = (): { payload: AdminActionSurveyInput } | { error: string } => {
    const responseCap = Number(draft.responseCap.trim());
    if (!Number.isInteger(responseCap) || responseCap < 1 || responseCap > 100000) {
      return { error: "Response cap must be a whole number from 1 to 100000." };
    }

    const minAge = draft.minAge.trim() ? Number(draft.minAge.trim()) : undefined;
    const maxAge = draft.maxAge.trim() ? Number(draft.maxAge.trim()) : undefined;
    if (
      (minAge !== undefined && (!Number.isInteger(minAge) || minAge < 0)) ||
      (maxAge !== undefined && (!Number.isInteger(maxAge) || maxAge < 0)) ||
      (minAge !== undefined && maxAge !== undefined && minAge > maxAge)
    ) {
      return { error: "Age values must be non-negative whole numbers, and minimum age cannot exceed maximum age." };
    }

    const healthFields = draft.eventType === "wealth" ? [] : parseCommaSeparated(draft.healthFields);
    const wealthFields = draft.eventType === "health" ? [] : parseCommaSeparated(draft.wealthFields);
    if (!healthFields.length && !wealthFields.length) {
      return { error: "Enter at least one requested field for the selected event type." };
    }

    const requestedFields = [...healthFields, ...wealthFields];
    const forbiddenField = requestedFields.find((field) =>
      field.split(".").some((part) => forbiddenFieldNames.has(part.trim().toLowerCase()))
    );
    if (forbiddenField) {
      return { error: `The field "${forbiddenField}" contains a direct identifier that cannot be requested.` };
    }

    return {
      payload: {
        eventID: makeEventID(),
        eventType: draft.eventType,
        howManyRecords: responseCap,
        status: "pending",
        isEvent: true,
        excludeAdminUsers: true,
        ageRange: { min: minAge, max: maxAge },
        location: {
          city: optionalValue(draft.city),
          area: optionalValue(draft.area),
          state: optionalValue(draft.state),
          country: optionalValue(draft.country),
        },
        filters: {
          gender: parseFilter(draft.genderFilter),
          city: parseFilter(draft.cityFilter),
          area: parseFilter(draft.areaFilter),
          state: parseFilter(draft.stateFilter),
          country: parseFilter(draft.countryFilter),
          bloodType: parseFilter(draft.bloodTypeFilter),
        },
        fields: { health: healthFields, wealth: wealthFields },
        notes: optionalValue(draft.notes),
      },
    };
  };

  const summarizePayload = (payload: AdminActionSurveyInput) => {
    const locations = payload.location
      ? Object.entries(payload.location).filter(([, value]) => value).map(([key, value]) => `${key}: ${value}`)
      : [];
    const filters = Object.entries(payload.filters || {}).map(([key, value]) =>
      `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
    );
    return [
      `Type: ${payload.eventType}`,
      `Response cap: ${payload.howManyRecords}`,
      `Age range: ${payload.ageRange?.min ?? "any"}–${payload.ageRange?.max ?? "any"}`,
      `Target location: ${locations.length ? locations.join("; ") : "unrestricted"}`,
      `Filters: ${filters.join("; ")}`,
      `Requested health fields: ${payload.fields?.health?.join(", ") || "none"}`,
      `Requested wealth fields: ${payload.fields?.wealth?.join(", ") || "none"}`,
      `System admins excluded: yes`,
      `Server notes: ${payload.notes || "none"}`,
    ].join("\n");
  };

  return (
    <AdminSurveyActionPage
      title="Admin survey event"
      subtitle="Configure the health, wealth, or combined event before triggering it."
      warning="This is a live event on the configured API. Eligible non-admin users can submit profile data when their devices sync. System admins are always excluded. The response cap is configurable; use a small cap for testing."
      buildPayload={buildPayload}
      summarizePayload={summarizePayload}
      createEvent={createAdminActionSurveyEvent}
    >
      <AdminSurveyActionSection title="Event settings">
        <AdminSurveyActionField
          label="Maximum responses"
          value={draft.responseCap}
          onChange={(value) => update("responseCap", value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          help="Whole number from 1 to 100000."
          required
        />
        <label className="block space-y-2 text-sm text-white/75">
          <span>Event type</span>
          <select
            value={draft.eventType}
            onChange={(event) => update("eventType", event.target.value as SurveyDraft["eventType"])}
            className="w-full rounded-xl border border-white/10 bg-[#071126] px-4 py-3 text-white outline-none focus:border-primary"
          >
            <option value="health">Health</option>
            <option value="wealth">Wealth</option>
            <option value="all">Health and wealth</option>
          </select>
        </label>
        <p className="text-xs leading-5 text-white/50">Event ID is generated automatically. Status is pending, and system admins cannot be included.</p>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Age eligibility">
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="Minimum age (optional)" value={draft.minAge} onChange={(value) => update("minAge", value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" />
          <AdminSurveyActionField label="Maximum age (optional)" value={draft.maxAge} onChange={(value) => update("maxAge", value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" />
        </div>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Target location">
        <p className="text-xs leading-5 text-white/50">Leave blank for unrestricted targeting. City and area are used by the event processor for server-side user matching.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="City" value={draft.city} onChange={(value) => update("city", value)} />
          <AdminSurveyActionField label="Area" value={draft.area} onChange={(value) => update("area", value)} />
          <AdminSurveyActionField label="State" value={draft.state} onChange={(value) => update("state", value)} />
          <AdminSurveyActionField label="Country" value={draft.country} onChange={(value) => update("country", value)} />
        </div>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Profile filters">
        <p className="text-xs leading-5 text-white/50">Use “all” or enter comma-separated allowed values for each filter.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="Gender" value={draft.genderFilter} onChange={(value) => update("genderFilter", value)} />
          <AdminSurveyActionField label="City" value={draft.cityFilter} onChange={(value) => update("cityFilter", value)} />
          <AdminSurveyActionField label="Area" value={draft.areaFilter} onChange={(value) => update("areaFilter", value)} />
          <AdminSurveyActionField label="State" value={draft.stateFilter} onChange={(value) => update("stateFilter", value)} />
          <AdminSurveyActionField label="Country" value={draft.countryFilter} onChange={(value) => update("countryFilter", value)} />
          <AdminSurveyActionField label="Blood type" value={draft.bloodTypeFilter} onChange={(value) => update("bloodTypeFilter", value)} />
        </div>
      </AdminSurveyActionSection>

      {draft.eventType !== "wealth" && (
        <AdminSurveyActionSection title="Requested health fields">
          <AdminSurveyActionTextarea
            label="Comma-separated field names or dot paths"
            value={draft.healthFields}
            onChange={(value) => update("healthFields", value)}
            help="Direct identifiers such as email, phone, name, and password are rejected. The server also appends mandatory fields listed below."
            rows={5}
          />
          <p className="text-xs leading-6 text-amber-100/70">Always added by the server: {alwaysIncludedHealthFields.join(", ")}</p>
        </AdminSurveyActionSection>
      )}

      {draft.eventType !== "health" && (
        <AdminSurveyActionSection title="Requested wealth fields">
          <AdminSurveyActionTextarea
            label="Comma-separated field names or dot paths"
            value={draft.wealthFields}
            onChange={(value) => update("wealthFields", value)}
            help="Direct identifiers such as email, phone, name, and password are rejected. The server also appends mandatory fields listed below."
            rows={5}
          />
          <p className="text-xs leading-6 text-amber-100/70">Always added by the server: {alwaysIncludedWealthFields.join(", ")}</p>
        </AdminSurveyActionSection>
      )}

      <AdminSurveyActionSection title="Event notes">
        <AdminSurveyActionTextarea label="Notes (optional)" value={draft.notes} onChange={(value) => update("notes", value)} rows={3} maxLength={1000} />
      </AdminSurveyActionSection>
    </AdminSurveyActionPage>
  );
}
