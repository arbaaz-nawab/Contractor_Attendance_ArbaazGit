/**
 * Goodenough College — Engineer list and approver configuration.
 *
 * APPROVAL MODEL (team-based, single approval):
 *   • Each engineer belongs to one line manager's team (see TEAMS below).
 *   • Only that engineer's line manager can approve their overtime.
 *   • OVERRIDE_APPROVERS can approve ANY engineer — used when a line manager
 *     is on leave, or for engineers not assigned to a team.
 *   • One approval is enough: PENDING -> FULLY APPROVED.
 */

export const ENGINEERS = [
  'David Onyenuforo',
  'Donnel Lewis',
  'Ethan Relf',
  'Krzysztof Niemalec',
  'Louis Ridley-Campbell',
  'Lukasz Sawicki',
  'Omar Ahmed',
  'Philip Abiodun',
  'Philip Bostock',
  'Slawomir Kwiatkowski',
  'William Owusu',

];

// ── Team assignment: line manager -> engineers they approve ────────────────
// To move an engineer, cut their name from one array and paste into the other.
export const TEAMS = {
  'Chris Vasta': [
    'David Onyenuforo',
    'Donnel Lewis',
    'Ethan Relf',
    'Krzysztof Niemalec',
    'Louis Ridley-Campbell',
  ],
  // Dean Marsh's original team; Graeme Semple (Head of Estates) took over from Dean.
  // (Briefly sat under Sarfraz Arfan in between.) Sarfraz keeps override rights
  // over every team via OVERRIDE_APPROVERS (as does Margarita Miller), but has no team of his own now.
  'Graeme Semple': [
    'Lukasz Sawicki',
    'Omar Ahmed',
    'Philip Abiodun',
    'Philip Bostock',
    'Slawomir Kwiatkowski',
    'William Owusu',
  ],
};

// Override approvers — can approve on any other manager's behalf (e.g. annual
// leave), and are the only approvers for engineers not listed in any team.
// Sarfraz sits above the Head of Estates (Graeme Semple); Margarita Miller has
// the same rights. Neither holds a team of their own.
export const OVERRIDE_APPROVERS = ['Sarfraz Arfan', 'Margarita Miller'];

// Backward-compatible alias (first override approver) for any older import.
export const OVERRIDE_APPROVER = OVERRIDE_APPROVERS[0];

/** True if name is one of OVERRIDE_APPROVERS (exact match, as before). */
export function isOverrideApprover(name) {
  return OVERRIDE_APPROVERS.includes(name);
}

// Everyone who may appear in the Approvals tab manager dropdown.
// OVERRIDE_APPROVERS are added explicitly because they hold no TEAMS key;
// the Set dedupes them should one ever be given a team.
export const APPROVERS = [
  ...new Set([...Object.keys(TEAMS), ...OVERRIDE_APPROVERS]),
];

/** Returns the line manager for an engineer, or '' if unassigned. */
export function getLineManager(engineerName) {
  const target = String(engineerName || '').trim().toLowerCase();
  for (const [manager, team] of Object.entries(TEAMS)) {
    if (team.some((e) => e.trim().toLowerCase() === target)) return manager;
  }
  return '';
}

/** True if managerName is allowed to approve overtime for engineerName. */
export function canApprove(managerName, engineerName) {
  if (!managerName) return false;
  if (isOverrideApprover(managerName)) return true;
  return getLineManager(engineerName) === managerName;
}

// Engineers with no line manager — only OVERRIDE_APPROVERS can approve these.
export const UNASSIGNED_ENGINEERS = ENGINEERS.filter((e) => !getLineManager(e));

// Week start day for the Weekly Duty Rota — payroll runs Monday–Sunday
export const WEEK_START_DAY = 1;

// All managers — used in amend/delete modals. Primary source is Supabase managers table.
export const MANAGERS = [
  'Arbaaz Nawab',
  'Chris Vasta',
  'Graeme Semple',
  'Jess Houghton', // Estates Co-Ordinator — amend/delete/rota/compliance only, NO approval rights
  'Margarita Miller',
  'Sarfraz Arfan',

];

// ── Planned Works — Estates weekly planned-works sheet ──────────────────────
// Separate from MANAGERS (the PIN/amend-dropdown list above): these are the
// actual contributors, used to build the per-person "rows added this week"
// tracker chips (pages/api/planned-works.js). Any of them can add or edit
// any row — there is no per-manager restriction here. Deliberately excludes
// PLANNED_WORKS_ADMIN — she compiles/exports the week, she isn't a
// contributor, so she must not get a tracker chip. For the "Entered by"
// selector (who may act, not who's tracked), use PLANNED_WORKS_PEOPLE below.
export const PLANNED_WORKS_MANAGERS = [
  'Arbaaz Nawab',
  'Chris Vasta',
  'Graeme Semple',
  'Jess Houghton',
  'Margarita Miller',
  'Sarfraz Arfan',
];

// Downloads the weekly Excel export and emails it on, manually, outside this
// app — no email sending is built into the Planned Works tab.
export const PLANNED_WORKS_ADMIN = 'Umayma Chakour';

// Fixed dropdown choices for the Planned Works row form. The full label
// (abbreviation included) is what gets stored in planned_works.building_name.
export const PLANNED_WORKS_BUILDINGS = [
  'Goodenough Hotel (GH)',
  'London House (LH)',
  'The Georgian houses (TGH)',
  'William Goodenough House (WGH)',
];
export const PLANNED_WORKS_EVENTS_OPTIONS = ['Yes', 'No', 'Not applicable'];
export const PLANNED_WORKS_RAMS_OPTIONS   = ['Yes', 'No'];
// Everyone who may act on the Planned Works tab: contributors plus the admin
// (deduped as a safety net, not because of a known overlap today). Used for
// "Person in charge" and the "Entered by" selector — NOT for the tracker,
// which must stay contributors-only (PLANNED_WORKS_MANAGERS above).
export const PLANNED_WORKS_PEOPLE = [...new Set([...PLANNED_WORKS_MANAGERS, PLANNED_WORKS_ADMIN])];

// Rows saved before these fields became dropdowns hold older values ('Y'/'N',
// 'N/A', 'London House'). Map them onto the current options where the meaning
// is unambiguous; anything else is returned unchanged (never guessed at).
export function normalisePlannedWorksRams(v) {
  const s = String(v || '').trim();
  if (/^y(es)?$/i.test(s)) return 'Yes';
  if (/^no?$/i.test(s)) return 'No';
  return s;
}
export function normalisePlannedWorksEvents(v) {
  const s = String(v || '').trim();
  if (/^y(es)?$/i.test(s)) return 'Yes';
  if (/^no?$/i.test(s)) return 'No';
  if (/^(n\/a|na|not applicable)$/i.test(s)) return 'Not applicable';
  return s;
}
export function normalisePlannedWorksBuilding(v) {
  const s = String(v || '').trim();
  const hit = PLANNED_WORKS_BUILDINGS.find(
    (b) => b.toLowerCase() === s.toLowerCase() || b.replace(/\s*\([A-Z]+\)$/, '').toLowerCase() === s.toLowerCase()
  );
  return hit || s;
}

// ── Parking — "Entered by" fixed extra option ───────────────────────────────
// The Parking "Entered by" dropdown (New Booking only) is otherwise built
// from the editable parking_staff table (named Estates staff). This one
// value is a fixed addition, not a staff member: picking it means "whoever
// is Duty Manager today" rather than a named person, so the form then asks
// for that person's actual name as free text and stores it separately
// (parking_bookings.duty_manager_name) — booked_by keeps the literal
// "Duty Manager" label so staff-list/tracker logic elsewhere is never
// confused by a one-off name appearing there. Checked server-side in
// pages/api/parking-save.js, not just enforced client-side.
export const PARKING_DUTY_MANAGER_OPTION = 'Duty Manager';

// ── Parking — "Parking location" (which authority/area the booking sits
// under) ─────────────────────────────────────────────────────────────────
// One of these two, required on every NEW booking (enforced client- and
// server-side) so every booking is filterable by it. Editing an older
// booking that predates this field is not forced to set it retroactively —
// it can be left as "not set" and filled in later, same spirit as Project
// Code. "Camden Council" means booked on the street (subject to Camden's
// parking rules); "Coram's Fields" is the other designated parking area.
export const PARKING_LOCATION_OPTIONS = ['Camden Council', "Coram's Fields"];
