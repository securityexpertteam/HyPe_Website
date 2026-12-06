import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AdminActionPoliticalInput,
  createAdminActionPoliticalEvent,
} from "../config/auth";
import {
  AdminSurveyActionField,
  AdminSurveyActionPage,
  AdminSurveyActionSection,
  AdminSurveyActionTextarea,
} from "./AdminSurveyActionPage";

type CandidateDraft = {
  rowID: string;
  candidateID: string;
  name: string;
  partyName: string;
  photoUrl: string;
  partyLogoUrl: string;
  manifesto: string;
};

type PoliticalDraft = {
  voteCap: string;
  title: string;
  description: string;
  minimumAge: string;
  startsAt: string;
  endsAt: string;
  targetCity: string;
  targetArea: string;
  targetState: string;
  targetCountry: string;
  constituency: string;
  pollState: string;
  pollCity: string;
  pollArea: string;
  postcode: string;
  pollCountry: string;
  notes: string;
  candidates: CandidateDraft[];
};

const toLocalDateTimeInput = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

const createCandidate = (number: number): CandidateDraft => ({
  rowID: `candidate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  candidateID: `candidate-${number}`,
  name: "",
  partyName: "",
  photoUrl: "",
  partyLogoUrl: "",
  manifesto: "",
});

const initialStart = new Date();
const initialEnd = new Date(initialStart.getTime() + 2 * 60 * 60 * 1000);

const initialDraft: PoliticalDraft = {
  voteCap: "3",
  title: "",
  description: "",
  minimumAge: "18",
  startsAt: toLocalDateTimeInput(initialStart),
  endsAt: toLocalDateTimeInput(initialEnd),
  targetCity: "",
  targetArea: "",
  targetState: "",
  targetCountry: "",
  constituency: "",
  pollState: "",
  pollCity: "",
  pollArea: "",
  postcode: "",
  pollCountry: "",
  notes: "",
  candidates: [createCandidate(1), createCandidate(2)],
};

const cleanOptional = (value: string) => value.trim() || undefined;

const makeEventID = () =>
  `admin_survey_political_web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export default function AdminPoliticalSurveySetupPage() {
  const [draft, setDraft] = useState(initialDraft);
  const update = <K extends keyof PoliticalDraft>(key: K, value: PoliticalDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const updateCandidate = (rowID: string, key: keyof Omit<CandidateDraft, "rowID">, value: string) =>
    setDraft((current) => ({
      ...current,
      candidates: current.candidates.map((candidate) =>
        candidate.rowID === rowID ? { ...candidate, [key]: value } : candidate
      ),
    }));

  const addCandidate = () => {
    setDraft((current) => {
      let candidateNumber = current.candidates.length + 1;
      const currentIDs = new Set(current.candidates.map((candidate) => candidate.candidateID.toLowerCase()));
      while (currentIDs.has(`candidate-${candidateNumber}`)) candidateNumber += 1;
      return { ...current, candidates: [...current.candidates, createCandidate(candidateNumber)] };
    });
  };

  const removeCandidate = (rowID: string) => {
    setDraft((current) => ({
      ...current,
      candidates: current.candidates.length > 2
        ? current.candidates.filter((candidate) => candidate.rowID !== rowID)
        : current.candidates,
    }));
  };

  const buildPayload = (): { payload: AdminActionPoliticalInput } | { error: string } => {
    const voteCap = Number(draft.voteCap.trim());
    if (!Number.isInteger(voteCap) || voteCap < 1 || voteCap > 100000) {
      return { error: "Vote cap must be a whole number from 1 to 100000." };
    }

    const minimumAge = Number(draft.minimumAge.trim());
    if (!Number.isInteger(minimumAge) || minimumAge < 18) {
      return { error: "Minimum eligible age must be a whole number of at least 18." };
    }
    if (!draft.title.trim()) return { error: "Enter a poll title." };

    const startsAt = new Date(draft.startsAt);
    const endsAt = new Date(draft.endsAt);
    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) {
      return { error: "Poll end date and time must be after the start date and time." };
    }
    if (draft.candidates.length < 2) return { error: "At least two candidates or options are required." };

    const candidateIDs = new Set<string>();
    for (const candidate of draft.candidates) {
      const candidateID = candidate.candidateID.trim();
      const normalizedID = candidateID.toLowerCase();
      if (!candidateID || !candidate.name.trim() || !candidate.partyName.trim()) {
        return { error: "Each candidate needs a unique ID, a name, and a party or group name." };
      }
      if (candidateIDs.has(normalizedID)) return { error: `Candidate ID "${candidateID}" is duplicated.` };
      candidateIDs.add(normalizedID);
    }

    return {
      payload: {
        eventID: makeEventID(),
        eventType: "political",
        isEvent: true,
        excludeAdminUsers: true,
        howManyRecords: voteCap,
        location: {
          city: cleanOptional(draft.targetCity),
          area: cleanOptional(draft.targetArea),
          state: cleanOptional(draft.targetState),
          country: cleanOptional(draft.targetCountry),
        },
        politicalSurvey: {
          title: draft.title.trim(),
          description: cleanOptional(draft.description),
          constituency: cleanOptional(draft.constituency),
          state: cleanOptional(draft.pollState),
          city: cleanOptional(draft.pollCity),
          area: cleanOptional(draft.pollArea),
          postcode: cleanOptional(draft.postcode),
          country: cleanOptional(draft.pollCountry),
          minEligibleAge: minimumAge,
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          candidates: draft.candidates.map((candidate) => ({
            candidateID: candidate.candidateID.trim(),
            name: candidate.name.trim(),
            partyName: candidate.partyName.trim(),
            photoUrl: cleanOptional(candidate.photoUrl),
            partyLogoUrl: cleanOptional(candidate.partyLogoUrl),
            manifesto: cleanOptional(candidate.manifesto),
          })),
        },
        notes: cleanOptional(draft.notes),
      },
    };
  };

  const summarizePayload = (payload: AdminActionPoliticalInput) => {
    const survey = payload.politicalSurvey;
    const targetLocation = Object.entries(payload.location || {})
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}: ${value}`);
    const pollLocation = [
      survey.constituency,
      survey.city,
      survey.area,
      survey.state,
      survey.postcode,
      survey.country,
    ].filter(Boolean);
    return [
      `Title: ${survey.title}`,
      `Vote cap: ${payload.howManyRecords}`,
      `Minimum age: ${survey.minEligibleAge}+`,
      `Starts: ${new Date(survey.startsAt).toLocaleString()}`,
      `Ends: ${new Date(survey.endsAt).toLocaleString()}`,
      `Audience location: ${targetLocation.length ? targetLocation.join("; ") : "unrestricted"}`,
      `Poll location metadata: ${pollLocation.length ? pollLocation.join(", ") : "none"}`,
      `Candidates: ${survey.candidates.map((candidate) => `${candidate.name} (${candidate.partyName})`).join("; ")}`,
      "Votes are account-linked. System admins are excluded. Voter ID is not collected.",
      `Notes: ${payload.notes || "none"}`,
    ].join("\n");
  };

  return (
    <AdminSurveyActionPage
      title="Political survey event"
      subtitle="Configure the live poll, dates, eligibility, audience, vote cap, and candidate options."
      warning="This creates a live political poll on the configured API. Eligible users can see it and cast account-linked votes. System admins are always excluded. Voter ID is not collected by this endpoint."
      buildPayload={buildPayload}
      summarizePayload={summarizePayload}
      createEvent={createAdminActionPoliticalEvent}
    >
      <AdminSurveyActionSection title="Poll details">
        <AdminSurveyActionField label="Poll title" value={draft.title} onChange={(value) => update("title", value)} required maxLength={180} />
        <AdminSurveyActionTextarea label="Description (optional)" value={draft.description} onChange={(value) => update("description", value)} rows={4} maxLength={2000} />
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="Maximum account-linked votes" value={draft.voteCap} onChange={(value) => update("voteCap", value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" help="Whole number from 1 to 100000." required />
          <AdminSurveyActionField label="Minimum eligible age" value={draft.minimumAge} onChange={(value) => update("minimumAge", value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" help="Must be 18 or older." required />
        </div>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Poll schedule">
        <p className="text-xs leading-5 text-white/50">Times use your browser's local timezone and are sent to the server in UTC.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="Start date and time" type="datetime-local" value={draft.startsAt} onChange={(value) => update("startsAt", value)} required />
          <AdminSurveyActionField label="End date and time" type="datetime-local" value={draft.endsAt} onChange={(value) => update("endsAt", value)} required />
        </div>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Audience location target">
        <p className="text-xs leading-5 text-white/50">These values restrict which eligible users are targeted.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="City" value={draft.targetCity} onChange={(value) => update("targetCity", value)} />
          <AdminSurveyActionField label="Area" value={draft.targetArea} onChange={(value) => update("targetArea", value)} />
          <AdminSurveyActionField label="State" value={draft.targetState} onChange={(value) => update("targetState", value)} />
          <AdminSurveyActionField label="Country" value={draft.targetCountry} onChange={(value) => update("targetCountry", value)} />
        </div>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Poll location details">
        <p className="text-xs leading-5 text-white/50">This metadata describes the poll's constituency or region; it is separate from the audience target above.</p>
        <AdminSurveyActionField label="Constituency" value={draft.constituency} onChange={(value) => update("constituency", value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSurveyActionField label="City" value={draft.pollCity} onChange={(value) => update("pollCity", value)} />
          <AdminSurveyActionField label="Area" value={draft.pollArea} onChange={(value) => update("pollArea", value)} />
          <AdminSurveyActionField label="State" value={draft.pollState} onChange={(value) => update("pollState", value)} />
          <AdminSurveyActionField label="Postcode" value={draft.postcode} onChange={(value) => update("postcode", value)} inputMode="numeric" />
          <AdminSurveyActionField label="Country" value={draft.pollCountry} onChange={(value) => update("pollCountry", value)} />
        </div>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Candidates or poll options">
        <p className="text-xs leading-5 text-white/50">At least two candidates are required. IDs must be unique. Photo URL, logo URL, and manifesto are optional.</p>
        <div className="space-y-4">
          {draft.candidates.map((candidate, index) => (
            <section key={candidate.rowID} className="rounded-2xl border border-white/10 bg-[#071126]/75 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="font-semibold text-white">Option {index + 1}</h3>
                {draft.candidates.length > 2 && (
                  <button type="button" onClick={() => removeCandidate(candidate.rowID)} className="flex items-center gap-2 rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-200 hover:bg-red-400/10">
                    <Trash2 className="h-4 w-4" />Remove
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminSurveyActionField label="Candidate ID" value={candidate.candidateID} onChange={(value) => updateCandidate(candidate.rowID, "candidateID", value)} required />
                <AdminSurveyActionField label="Candidate or option name" value={candidate.name} onChange={(value) => updateCandidate(candidate.rowID, "name", value)} required />
                <AdminSurveyActionField label="Party or group name" value={candidate.partyName} onChange={(value) => updateCandidate(candidate.rowID, "partyName", value)} required />
                <AdminSurveyActionField label="Photo URL (optional)" value={candidate.photoUrl} onChange={(value) => updateCandidate(candidate.rowID, "photoUrl", value)} type="url" />
                <AdminSurveyActionField label="Party logo URL (optional)" value={candidate.partyLogoUrl} onChange={(value) => updateCandidate(candidate.rowID, "partyLogoUrl", value)} type="url" />
              </div>
              <div className="mt-4">
                <AdminSurveyActionTextarea label="Manifesto or option description (optional)" value={candidate.manifesto} onChange={(value) => updateCandidate(candidate.rowID, "manifesto", value)} rows={3} maxLength={2000} />
              </div>
            </section>
          ))}
        </div>
        <button type="button" onClick={addCandidate} className="btn-outline flex items-center gap-2 px-4 py-3 text-xs">
          <Plus className="h-4 w-4" />Add candidate or option
        </button>
      </AdminSurveyActionSection>

      <AdminSurveyActionSection title="Event notes">
        <AdminSurveyActionTextarea label="Notes (optional)" value={draft.notes} onChange={(value) => update("notes", value)} rows={3} maxLength={1000} />
      </AdminSurveyActionSection>
    </AdminSurveyActionPage>
  );
}
