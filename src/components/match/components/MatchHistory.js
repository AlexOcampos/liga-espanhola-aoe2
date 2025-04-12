import React from "react";
import styled from "styled-components";
import { Loading } from "../../../components";
import {
  MATCH_STATUS_HIDDEN,
  MATCH_STATUS_NOT_STARTED,
  MATCH_STATUS_PENDING_DATE,
  MATCH_STATUS_FINISHED,
  MATCH_STATUS_REVIEWED,
} from "../../../utils/constants";

const MatchHistory = ({ matches, loading, error, playerId }) => (
  <MatchHistoryWrapper>
    {loading && <Loading />}
    {error && <p>Error cargando el histórico de partidos</p>}
    {!loading && !error && matches && (
      <div className="match-history">
        {matches.map((match) => {
          const win =
            (match.playerAid === playerId &&
              (match.playerAresult > match.playerBresult ||
                match.playerAaw === "AW")) ||
            (match.playerBid === playerId &&
              (match.playerBresult > match.playerAresult ||
                match.playerBaw === "AW"))
              ? "win"
              : "";
          const defeat =
            (match.playerAid === playerId &&
              (match.playerAresult < match.playerBresult ||
                match.playerBaw === "AW")) ||
            (match.playerBid === playerId &&
              (match.playerBresult < match.playerAresult ||
                match.playerAaw === "AW"))
              ? "defeat"
              : "";
          const hidden = match.status === MATCH_STATUS_HIDDEN ? "hidden" : "";
          const result =
            playerId === match.playerAid
              ? match.playerAresult
              : match.playerBresult;
          const bye =
            match.playerAusername === "DESCANSA" ||
            match.playerBusername === "DESCANSA";
          return (
            <div
              key={`match-history-${match.matchId}`}
              className={`match-history-item ${win} ${defeat} ${hidden}`}
            >
              {!bye && match.status === MATCH_STATUS_HIDDEN ? "?" : ""}
              {!bye && match.status === MATCH_STATUS_PENDING_DATE ? "?" : ""}
              {!bye && match.status === MATCH_STATUS_NOT_STARTED ? "?" : ""}
              {!bye &&
              [MATCH_STATUS_FINISHED, MATCH_STATUS_REVIEWED].includes(
                match.status
              )
                ? result
                : ""}
              {bye ? "-" : ""}
            </div>
          );
        })}
      </div>
    )}
  </MatchHistoryWrapper>
);

const MatchHistoryWrapper = styled.div`
  .match-history {
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;

    .match-history-item {
      background-color: var(--clr-grey-5);
      width: 2rem;
      height: 2rem;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 8px;
      margin: 0.2rem;
    }
    .hidden {
      background-color: var(--clr-black);
      border: 1px solid var(--clr-grey-a);
    }
    .win {
      background-color: var(--clr-green-dark);
    }
    .defeat {
      background-color: var(--clr-red-dark);
    }
  }
`;

export default MatchHistory;
