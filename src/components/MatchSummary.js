import React from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";

const MatchSummary = ({
  id,
  status,
  match_date,
  player_a_username,
  player_a_result,
  player_a_aw,
  player_b_username,
  player_b_result,
  player_b_aw,
}) => {
  const winnerA = player_a_result > player_b_result || player_a_aw.length > 0;
  const winnerB = player_b_result > player_a_result || player_b_aw.length > 0;

  const notPlayed = status === "NOT_STARTED";
  const matchDate =
    match_date && match_date != null ? (
      new Date(match_date).toLocaleString("es-ES", {
        timeZone: "Europe/Madrid",
      })
    ) : (
      <i>Pendiente fecha</i>
    );

  if (status === "HIDDEN") {
    return (
      <WrapperPending className={`matchId-${id}`}>
        Partida no publicada todavía.
      </WrapperPending>
    );
  }
  if (player_a_username === "DESCANSA" || player_b_username === "DESCANSA") {
    return (
      <WrapperBye>
        <b>Jornada de DESCANSO</b>
      </WrapperBye>
    );
  }
  return (
    <Wrapper>
      <Link to={`/match/${id}`}>
        <div
          className={`match-row  ${
            status === "NOT_STARTED" ? "date-game" : "no-date"
          }`}
        >
          {status === "NOT_STARTED" ? <b>{matchDate}</b> : ""}
        </div>
        <div className="match-row">
          <span className={winnerA ? "winner-player" : ""}>
            {player_a_username}
          </span>
          {!notPlayed ? (
            <span className={winnerA ? "winner" : "looser"}>
              {player_a_aw} {player_a_result}
            </span>
          ) : (
            ""
          )}
        </div>
        <div className="match-row">
          <span className={winnerB ? "winner-player" : ""}>
            {player_b_username}
          </span>
          {!notPlayed ? (
            <span className={winnerB ? "winner" : "looser"}>
              {player_b_aw} {player_b_result}
            </span>
          ) : (
            ""
          )}
        </div>
      </Link>
    </Wrapper>
  );
};

const WrapperBye = styled.section`
  border: solid 1px var(--clr-grey-1);
  border-radius: 8px;
  width: 16rem;
  height: 6rem;
  margin: 0.5rem;
  padding: 0rem;
  font-size: 0.8rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: var(--clr-grey-5);
  color: var(--clr-black);
`;

const WrapperPending = styled.section`
  border: solid 1px var(--clr-grey-1);
  border-radius: 8px;
  width: 16rem;
  height: 6rem;
  margin: 0.5rem;
  padding: 0rem;
  font-size: 0.8rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

const Wrapper = styled.section`
  border: solid 1px var(--clr-grey-1);
  border-radius: 8px;
  width: 16rem;
  height: 6rem;
  margin: 0.5rem;
  padding: 0rem;
  font-size: 0.8rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  .match-row {
    display: flex;
    justify-content: space-between;
    padding: 0.3rem;
    margin-top: 0rem;
    margin-bottom: 0rem;
    margin-left: 0.2rem;
    margin-right: 0.2rem;
    height: 2rem;
  }
  .date-game {
    margin-left: 0rem;
    margin-right: 0rem;
    background-color: var(--clr-grey-1);
    color: var(--clr-black);
    display: flex;
    justify-content: center;
    align-items: center;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }
  .no-date {
    height: 0rem;
  }
  .winner-player {
    font-weight: bold;
  }
  .winner {
    color: var(--clr-green-dark);
  }
  .looser {
    color: var(--clr-red-dark);
  }
`;

export default MatchSummary;
