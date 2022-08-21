import {
  REG_GRP_LOADING_IN_PROGRESS,
  REG_GRP_LOADING_ERROR,
  REG_GRP_LOADING_COMPLETED,
  REG_GRP_UPDATED,
} from "../actions";

const registrations_reducer = (state, action) => {
  if (action.type === REG_GRP_LOADING_IN_PROGRESS) {
    return { ...state, regGroupInProgress: true };
  }
  if (action.type === REG_GRP_LOADING_COMPLETED) {
    return {
      ...state,
      regGroupInProgress: false,
      regGroupCompleted: true,
      regGroups: action.payload,
    };
  }
  if (action.type === REG_GRP_LOADING_ERROR) {
    return { ...state, regInProgress: false, regError: true };
  }
  if (action.type === REG_GRP_UPDATED) {
    let tempRegistrationGroups = state.regGroups.map((regGroup) => {
      if (regGroup.id === action.payload.regGroup.id) {
        return { ...action.payload.regGroup };
      }
      return regGroup;
    });

    return { ...state, registrations: tempRegistrationGroups };
  }
  throw new Error(`No Matching "${action.type}" - action type`);
};

export default registrations_reducer;
