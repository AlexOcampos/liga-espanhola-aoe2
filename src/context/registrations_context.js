import axios from "axios";
import React, { useContext, useEffect, useReducer } from "react";
import reducer from "../reducers/registrations_reducer";
import { registrations_url } from "../utils/constants";
import {
  REG_LOADING_IN_PROGRESS,
  REG_LOADING_ERROR,
  REG_LOADING_COMPLETED,
  REG_UPDATED,
  REG_FILTER,
  REG_RESET_FILTER,
} from "../actions";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

const initialState = {
  allRegistrations: [],
  registrations: [],
  regInProgress: false,
  regError: false,
  regCompleted: false,
};

const RegistrationsContext = React.createContext();

export const RegistrationsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchRegistrations = async (url) => {
    dispatch({ type: REG_LOADING_IN_PROGRESS });

    try {
      const response = await axios.get(url);
      const registrations = response.data;

      dispatch({ type: REG_LOADING_COMPLETED, payload: registrations });
    } catch (error) {
      dispatch({ type: REG_LOADING_ERROR });
    }
  };

  const filterRegisters = (filterState) => {
    dispatch({ type: REG_FILTER, payload: { filterState: filterState } });
  };

  const resetFilterRegisters = () => {
    dispatch({ type: REG_RESET_FILTER });
  };

  const updateRegistration = (registration) => {
    dispatch({ type: REG_UPDATED, payload: { registration: registration } });
  };

  const handleChange = (event, registration) => {
    const name = event.target.name;
    var value = event.target.value;

    const specialFields = [
      "cond_50games",
      "cond_10games_lastmonth",
      "cond_3months",
      "cond_bans",
    ];

    if (specialFields.includes(name)) {
      value = event.target.checked;
    }

    // console.log(`{ ${name}: ${value} }`);

    dispatch({
      type: REG_UPDATED,
      payload: { registration: { ...registration, [name]: value } },
    });
  };

  useEffect(() => {
    fetchRegistrations(registrations_url);
  }, []);

  return (
    <RegistrationsContext.Provider
      value={{
        ...state,
        updateRegistration,
        handleChange,
        filterRegisters,
        resetFilterRegisters,
      }}
    >
      {children}
    </RegistrationsContext.Provider>
  );
};
// make sure use
export const useRegistrationsContext = () => {
  return useContext(RegistrationsContext);
};
