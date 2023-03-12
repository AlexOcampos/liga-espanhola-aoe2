import React, { useContext, useReducer } from "react";
import axios from "axios";
import reducer from "../reducers/match_reducer";
import { match_detail_url } from "../utils/constants";
import {
  UPDATE_MATCH,
  UPDATE_MATCH_GAME_IDS,
  MATCH_LOADING_IN_PROGRESS,
  MATCH_LOADING_COMPLETED,
  MATCH_LOADING_ERROR,
} from "../actions";
import _ from "lodash";

const initialState = {
  loading: false,
  error: false,
  match: null,
  gameIds: null,
};

const MatchContext = React.createContext();

export const MatchProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchMatch = async (matchId) => {
    console.log("match_context :: fetchMatch");
    if (
      matchId &&
      !state.loading &&
      (!state.match || state.match.matchId !== matchId)
    ) {
      //console.log(`MatchContext :: Loading match data ${matchId}`);
      const url = `${match_detail_url.replace(":matchId", matchId)}`;
      dispatch({
        type: MATCH_LOADING_IN_PROGRESS,
      });

      try {
        const response = await axios.get(url);
        if (response.status === 200) {
          //console.log(response.data);
          var infoMatch = {
            match: { ...response.data },
            gameIds: [
              ...response.data.games.map((game) => {
                return {
                  sequence: game.sequence,
                  gameAoe2Id: game.gameAoe2Id,
                };
              }),
            ],
          };
          //console.log(infoMatch);
          dispatch({
            type: MATCH_LOADING_COMPLETED,
            payload: { ...infoMatch },
          });
        } else {
          dispatch({
            type: MATCH_LOADING_ERROR,
          });
        }
      } catch (error) {
        dispatch({ type: MATCH_LOADING_ERROR });
      }
    }
  };

  const updateAutomFields = (match) => {
    var toRet = { ...match };

    if (
      match.playerAaw === "AW" ||
      match.playerAaw === "AL" ||
      match.playerBaw === "AW" ||
      match.playerBaw === "AL"
    ) {
      return toRet;
    }

    // update State
    const maxCounterWins = 3;
    const maxGames = match.gamesFormat === "PA3" ? 3 : 5;
    let counterWinsA = 0;
    let counterWinsB = 0;
    let games = 0;
    for (var i = 0; i < match.games.length; i++) {
      if (match.games[i].gameWinner === match.playerAid) {
        games = games + 1;
        counterWinsA = counterWinsA + 1;
      }
      if (match.games[i].gameWinner === match.playerBid) {
        games = games + 1;
        counterWinsB = counterWinsB + 1;
      }
    }

    if (
      (counterWinsA === maxCounterWins ||
        counterWinsB === maxCounterWins ||
        games === maxGames) &&
      toRet.status !== "REVIEWED" &&
      toRet.status !== "FINISHED"
    ) {
      toRet.status = "FINISHED";
    }

    toRet.playerAresult = counterWinsA;
    toRet.playerBresult = counterWinsB;

    return toRet;
  };

  const updateMatchGameIds = (gameIds) => {
    console.log("match_context :: updateMatch-Games");
    dispatch({
      type: UPDATE_MATCH_GAME_IDS,
      payload: { gameIds: gameIds },
    });
  };

  const updateMatch = (match) => {
    console.log("match_context :: updateMatch");
    console.log(match);
    console.log(state);

    if (
      _.isEqual(state.match, match) &&
      _.isEqual(state.match.games, match.games)
    ) {
      // console.log("no update");
    } else {
      dispatch({
        type: UPDATE_MATCH,
        payload: { match: updateAutomFields(match) },
      });
    }
  };

  return (
    <MatchContext.Provider
      value={{
        ...state,
        fetchMatch,
        updateMatch,
        updateMatchGameIds,
      }}
    >
      {children}
    </MatchContext.Provider>
  );
};
// make sure use
export const useMatchContext = () => {
  return useContext(MatchContext);
};
