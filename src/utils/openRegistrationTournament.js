import { PENDING, REV_IN_PROGRESS, APPROBED } from "./constants";

export const ACTIVE_REGISTRATION_STATUSES = [
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
];

const STATUS_LABELS = {
  [APPROBED]: "Aceptado",
  [REV_IN_PROGRESS]: "En revisión",
  [PENDING]: "Pendiente",
};

const toTimestamp = (value) => {
  if (!value) return 0;
  const ts = new Date(value).getTime();
  return Number.isNaN(ts) ? 0 : ts;
};

export const findOpenRegistrationTournament = (tournaments) => {
  if (!Array.isArray(tournaments)) return null;

  const open = tournaments.filter((t) => t && t.status === "registers");
  if (open.length === 0) return null;

  const sorted = [...open].sort((a, b) => {
    const startDiff = toTimestamp(b.startDate) - toTimestamp(a.startDate);
    if (startDiff !== 0) return startDiff;
    const endDiff = toTimestamp(b.endDate) - toTimestamp(a.endDate);
    if (endDiff !== 0) return endDiff;
    return toTimestamp(b.timeCreated) - toTimestamp(a.timeCreated);
  });

  return sorted[0];
};

export const buildRegisteredPlayerMap = (tournamentPlayers) => {
  if (!Array.isArray(tournamentPlayers)) return {};

  const map = {};
  for (const entry of tournamentPlayers) {
    if (
      entry &&
      entry.playerId &&
      ACTIVE_REGISTRATION_STATUSES.includes(entry.status)
    ) {
      map[entry.playerId] = entry.status;
    }
  }
  return map;
};

export const getRegistrationStatusLabel = (status) =>
  STATUS_LABELS[status] || "";
