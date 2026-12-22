import {
  generateGameId,
  mapReplayUploadError,
  REPLAY_MAX_UPLOAD_BYTES,
  uploadMatchReplayRequest,
  validateReplayFile,
} from "./matchReplay";
import { matchFormReducer, initialState } from "../reducers/matchFormReducer";

describe("matchReplay utils", () => {
  test("validateReplayFile rejects missing, invalid extension, empty and oversized files", () => {
    expect(validateReplayFile(null).valid).toBe(false);
    expect(validateReplayFile({ name: "clip.mp4", size: 100 }).valid).toBe(false);
    expect(validateReplayFile({ name: "empty.aoe2record", size: 0 }).valid).toBe(false);
    expect(
      validateReplayFile({
        name: "huge.aoe2record",
        size: REPLAY_MAX_UPLOAD_BYTES + 1,
      }).valid
    ).toBe(false);
  });

  test("validateReplayFile accepts valid .aoe2record files case-insensitively", () => {
    expect(validateReplayFile({ name: "game.aoe2record", size: 1024 })).toEqual({
      valid: true,
      error: null,
    });
    expect(validateReplayFile({ name: "GAME.AOE2RECORD", size: 2048 })).toEqual({
      valid: true,
      error: null,
    });
  });

  test("generateGameId returns a valid UUIDv4 string", () => {
    const id = generateGameId();
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  test("mapReplayUploadError maps HTTP status codes to clear Spanish messages", () => {
    expect(mapReplayUploadError({ response: { status: 400 } })).toMatch(/inválido/i);
    expect(mapReplayUploadError({ response: { status: 401 } })).toMatch(/sesión/i);
    expect(mapReplayUploadError({ response: { status: 403 } })).toMatch(/permisos/i);
    expect(mapReplayUploadError({ response: { status: 413 } })).toMatch(/25 MB/i);
    expect(mapReplayUploadError({ response: { status: 502 } })).toMatch(/almacenamiento/i);
    expect(mapReplayUploadError(new Error("Network"))).toMatch(/No se pudo subir/i);
  });

  test("uploadMatchReplayRequest posts FormData with auth headers using injected httpClient", async () => {
    const fakeClient = {
      post: jest.fn().mockResolvedValue({ data: { filename: "match_1_game_2_raw.aoe2record" } }),
    };
    const fakeFile = new File(["replay"], "game.aoe2record", {
      type: "application/octet-stream",
    });

    const data = await uploadMatchReplayRequest({
      httpClient: fakeClient,
      uploadUrl: "https://api.example/upload",
      file: fakeFile,
      token: "jwt-token",
      getHeaders: (t) => ({ Authorization: `Bearer ${t}` }),
    });

    expect(data).toEqual({ filename: "match_1_game_2_raw.aoe2record" });
    expect(fakeClient.post).toHaveBeenCalledTimes(1);
    const [url, body, options] = fakeClient.post.mock.calls[0];
    expect(url).toBe("https://api.example/upload");
    expect(body).toBeInstanceOf(FormData);
    expect(body.get("file")).toBe(fakeFile);
    expect(options).toEqual({ headers: { Authorization: "Bearer jwt-token" } });
  });
});

describe("matchFormReducer replay state", () => {
  const baseMatch = {
    matchId: "m-1",
    gamesFormat: "PA3",
    playerAid: "p-a",
    playerBid: "p-b",
    status: "NOT_STARTED",
    matchDate: null,
    mapDraft: "",
    civDraft: "",
    games: [
      {
        gameId: "g-1",
        sequence: 1,
        gameCivA: "Aztecs",
        gameCivB: "Mayans",
        map: "Arabia",
        gameWinner: "",
        gameRec: "match_m-1_game_g-1_raw.aoe2record",
      },
    ],
  };

  test("INIT_MATCH and PUBLISH_ACK preserve gameId and gameRec", () => {
    const initialized = matchFormReducer(initialState, {
      type: "INIT_MATCH",
      payload: baseMatch,
    });
    expect(initialized.games[0].gameId).toBe("g-1");
    expect(initialized.games[0].gameRec).toBe("match_m-1_game_g-1_raw.aoe2record");

    const acked = matchFormReducer(initialized, {
      type: "PUBLISH_ACK",
      payload: {
        ...baseMatch,
        games: [
          { ...baseMatch.games[0], gameId: "g-1-server" },
        ],
      },
    });
    expect(acked.games[0].gameId).toBe("g-1-server");
    expect(acked.changesPending).toBe(false);
  });

  test("SET_GAME_REC updates games and _match.games without flipping changesPending", () => {
    const initialized = matchFormReducer(initialState, {
      type: "INIT_MATCH",
      payload: { ...baseMatch, games: [] },
    });
    expect(initialized.changesPending).toBe(false);

    const updated = matchFormReducer(initialized, {
      type: "SET_GAME_REC",
      payload: {
        sequence: 2,
        gameId: "g-2",
        gameRec: "match_m-1_game_g-2_raw.aoe2record",
      },
    });
    expect(updated.games[1].gameId).toBe("g-2");
    expect(updated.games[1].gameRec).toBe("match_m-1_game_g-2_raw.aoe2record");
    expect(updated._match.games[0]).toMatchObject({
      sequence: 2,
      gameId: "g-2",
      gameRec: "match_m-1_game_g-2_raw.aoe2record",
    });
    expect(updated.changesPending).toBe(false);
  });
});
