import {
  SEASON_GRP_LOADING_IN_PROGRESS,
  SEASON_GRP_LOADING_ERROR,
  SEASON_GRP_LOADING_COMPLETED,
  SEASON_GRP_UPDATED,
} from "../actions";

const season_division_reducer = (state, action) => {
  if (action.type === SEASON_GRP_LOADING_IN_PROGRESS) {
    return { ...state, seasonGrpInProgress: true };
  }
  if (action.type === SEASON_GRP_LOADING_COMPLETED) {
    return {
      ...state,
      seasonGrpInProgress: false,
      seasonGrpCompleted: true,
      divisionPlayers: action.payload,
    };
  }
  if (action.type === SEASON_GRP_LOADING_ERROR) {
    return {
      ...state,
      SEASON_GRP_LOADING_IN_PROGRESS: false,
      SEASON_GRP_LOADING_ERROR: true,
    };
  }
  if (action.type === SEASON_GRP_UPDATED) {
    return { ...state, divisionId: action.payload.divisionId };
  }
  throw new Error(
    `Season Division Reducer :: No Matching "${action.type}" - action type`
  );
};

export default season_division_reducer;
