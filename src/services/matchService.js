import api, { authedGet, authedPut } from "./api";
import { getAuthHeaders } from "../utils/authHeaders";
import {
  api_v3_get_match_by_id,
  api_v3_update_match_by_players,
  api_v3_update_match_by_admin,
  api_v3_upload_match_rec,
} from "../utils/constants";
import { uploadMatchReplayRequest } from "../utils/matchReplay";

export const getMatch = async (matchId, token) => {
  const url = api_v3_get_match_by_id(matchId);
  return authedGet(url, token);
};

export const updateMatchByPlayer = async (matchId, data, token) => {
  const url = api_v3_update_match_by_players(matchId);
  return authedPut(url, data, token);
};

export const updateMatchByAdmin = async (matchId, data, token) => {
  const url = api_v3_update_match_by_admin(matchId);
  return authedPut(url, data, token);
};

export const uploadMatchRec = async (matchId, gameId, file, token, sequence) =>
  uploadMatchReplayRequest({
    httpClient: api,
    uploadUrl: api_v3_upload_match_rec(matchId, gameId, sequence),
    file,
    token,
    getHeaders: getAuthHeaders,
  });
