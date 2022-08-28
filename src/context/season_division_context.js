import axios from "axios";
import React, { useContext, useEffect, useReducer } from "react";
import reducer from "../reducers/season_division_reducer";
import { season_group_url } from "../utils/constants";
import {
  SEASON_GRP_LOADING_IN_PROGRESS,
  SEASON_GRP_LOADING_ERROR,
  SEASON_GRP_LOADING_COMPLETED,
  SEASON_GRP_UPDATED,
} from "../actions";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

const initialState = {
  season: 5,
  divisionId: null,
  divisionPlayers: [],
  seasonGrpInProgress: false,
  seasonGrpError: false,
  seasonGrpCompleted: false,
};

const SeasonDivision = React.createContext();

export const SeasonDivisionProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchSeasonDivision = async () => {
    if (!state.divisionId || !state.season) {
      return;
    }
    const url = season_group_url
      .replace("$SEASON_ID", state.season)
      .replace("$DIVISION_ID", state.divisionId);
    dispatch({ type: SEASON_GRP_LOADING_IN_PROGRESS });

    try {
      const response = await axios.get(url);
      const seasonDivision = response.data;

      dispatch({ type: SEASON_GRP_LOADING_COMPLETED, payload: seasonDivision });
    } catch (error) {
      dispatch({ type: SEASON_GRP_LOADING_ERROR });
    }
  };

  const updateDivisionId = (divisionId) => {
    dispatch({ type: SEASON_GRP_UPDATED, payload: { divisionId: divisionId } });
  };

  const updatePlayer = (event) => {
    const name = event.target.name;
    var value = event.target.value;
  };

  useEffect(() => {
    fetchSeasonDivision();
    // eslint-disable-next-line
  }, [state.divisionId]);

  return (
    <SeasonDivision.Provider
      value={{ ...state, fetchSeasonDivision, updateDivisionId }}
    >
      {children}
    </SeasonDivision.Provider>
  );
};
// make sure use
export const useSeasonDivisionContext = () => {
  return useContext(SeasonDivision);
};
