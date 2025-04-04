import React from "react";
import styled from "styled-components";
import { MatchSummary } from "../";

const MatchList = ({ title, matches }) => (
  <MatchesContainer>
    <h5>{title}</h5>
    <div className="list">
      {matches.length === 0 ? (
        <p>No hay partidas</p>
      ) : (
        matches.map((match) => (
          <div className="match" key={match.matchId}>
            <span>{`Jornada ${match.leagueDay}`}</span>
            <MatchSummary {...match} />
          </div>
        ))
      )}
    </div>
  </MatchesContainer>
);

const MatchesContainer = styled.div`
  h5 {
    margin-top: 2rem;
  }
  .list {
    display: flex;
    flex-wrap: wrap;

    .match {
      margin-bottom: 1rem;
      margin-right: 3rem;
    }
  }
`;

export default MatchList;
