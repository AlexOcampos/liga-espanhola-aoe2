import {
  findOpenRegistrationTournament,
  buildRegisteredPlayerMap,
  getRegistrationStatusLabel,
} from "./openRegistrationTournament";

describe("openRegistrationTournament", () => {
  describe("findOpenRegistrationTournament", () => {
    test("returns null for non-array input or when none have status 'registers'", () => {
      expect(findOpenRegistrationTournament(null)).toBeNull();
      expect(findOpenRegistrationTournament([])).toBeNull();
      expect(
        findOpenRegistrationTournament([
          { tournamentId: "1", name: "T10", status: "finished" },
          { tournamentId: "2", name: "T11", status: "on going" },
          { tournamentId: "3", name: "T12", status: "registers-closed" },
          { tournamentId: "4", name: "T13", status: "private" },
        ])
      ).toBeNull();
    });

    test("returns the single tournament with status 'registers'", () => {
      const t12 = { tournamentId: "t12", name: "Temporada 12", status: "registers" };
      expect(
        findOpenRegistrationTournament([
          { tournamentId: "t11", name: "Temporada 11", status: "on going" },
          t12,
        ])
      ).toBe(t12);
    });

    test("picks the newest tournament when multiple have status 'registers'", () => {
      const olderStart = {
        tournamentId: "old",
        name: "T11",
        status: "registers",
        startDate: "2026-01-01T00:00:00Z",
        endDate: "2026-03-01T00:00:00Z",
        timeCreated: "2025-12-01T00:00:00Z",
      };
      const newerStart = {
        tournamentId: "new",
        name: "T12",
        status: "registers",
        startDate: "2026-05-01T00:00:00Z",
        endDate: "2026-07-01T00:00:00Z",
        timeCreated: "2026-04-01T00:00:00Z",
      };
      const sameStartNewerEnd = {
        tournamentId: "newer-end",
        name: "T12b",
        status: "registers",
        startDate: "2026-05-01T00:00:00Z",
        endDate: "2026-08-01T00:00:00Z",
        timeCreated: "2026-04-01T00:00:00Z",
      };
      const sameStartEndNewerCreated = {
        tournamentId: "newer-created",
        name: "T12c",
        status: "registers",
        startDate: "2026-05-01T00:00:00Z",
        endDate: "2026-08-01T00:00:00Z",
        timeCreated: "2026-04-15T00:00:00Z",
      };

      expect(
        findOpenRegistrationTournament([olderStart, newerStart])
      ).toBe(newerStart);
      expect(
        findOpenRegistrationTournament([
          olderStart,
          newerStart,
          sameStartNewerEnd,
          sameStartEndNewerCreated,
        ])
      ).toBe(sameStartEndNewerCreated);
    });
  });

  describe("buildRegisteredPlayerMap", () => {
    test("returns empty object for non-array input", () => {
      expect(buildRegisteredPlayerMap(null)).toEqual({});
      expect(buildRegisteredPlayerMap(undefined)).toEqual({});
      expect(buildRegisteredPlayerMap([])).toEqual({});
    });

    test("keeps active statuses and excludes rejected, unknown, or missing playerId", () => {
      const result = buildRegisteredPlayerMap([
        { playerId: "p1", status: "APPROBED" },
        { playerId: "p2", status: "PENDING" },
        { playerId: "p3", status: "REV_IN_PROGRESS" },
        { playerId: "p4", status: "REJECTED" },
        { playerId: "p5", status: "BANNED" },
        { playerId: "", status: "APPROBED" },
        null,
      ]);

      expect(result).toEqual({
        p1: "APPROBED",
        p2: "PENDING",
        p3: "REV_IN_PROGRESS",
      });
    });
  });

  describe("getRegistrationStatusLabel", () => {
    test("maps known statuses and falls back to empty string", () => {
      expect(getRegistrationStatusLabel("APPROBED")).toBe("Aceptado");
      expect(getRegistrationStatusLabel("REV_IN_PROGRESS")).toBe("En revisión");
      expect(getRegistrationStatusLabel("PENDING")).toBe("Pendiente");
      expect(getRegistrationStatusLabel("REJECTED")).toBe("");
      expect(getRegistrationStatusLabel(undefined)).toBe("");
    });
  });
});
