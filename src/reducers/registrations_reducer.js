import {
  REG_LOADING_IN_PROGRESS,
  REG_LOADING_COMPLETED,
  REG_LOADING_ERROR,
  REG_UPDATED,
} from "../actions";

const registrations_reducer = (state, action) => {
  if (action.type === REG_LOADING_IN_PROGRESS) {
    return { ...state, regInProgress: true };
  }
  if (action.type === REG_LOADING_COMPLETED) {
    return {
      ...state,
      regInProgress: false,
      regCompleted: true,
      registrations: action.payload,
    };
  }
  if (action.type === REG_LOADING_ERROR) {
    return { ...state, regInProgress: false, regError: true };
  }
  if (action.type === REG_UPDATED) {
    let tempRegistrations = state.registrations.map((registration) => {
      if (registration.id === action.payload.registration.id) {
        return { ...action.payload.registration };
      }
      return registration;
    });
    console.log(`REG_UPDATED:`);
    console.log(tempRegistrations);

    return { ...state, registrations: tempRegistrations };
  }
  throw new Error(`No Matching "${action.type}" - action type`);
};

export default registrations_reducer;
