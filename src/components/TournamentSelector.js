import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { FiSettings } from "react-icons/fi";

const TournamentSelector = ({
  tournaments,
  currentTournament,
  setCurrentTournament,
  showSettings = true,
}) => {
  return (
    <TournamentItems>
      {tournaments.map((tournament) => (
        <div
          key={tournament.tournamentId}
          className={`tournament-item ${
            currentTournament === tournament.tournamentId
              ? "tournament-item-selected"
              : ""
          }`}
          onClick={() => setCurrentTournament(tournament.tournamentId)}
        >
          {tournament.name.replace("Temporada ", "T")}
        </div>
      ))}
      {showSettings && (
        <Link to="/admin/tournament/admin" className="tournament-item-settings">
          <FiSettings />
        </Link>
      )}
    </TournamentItems>
  );
};

const TournamentItems = styled.div`
  display: flex;
  width: 100%;
  flex-direction: row;
  justify-content: space-evenly;
  align-items: center;
  padding-left: 2rem;
  padding-right: 2rem;
  background-color: var(--clr-grey-d);
  border-radius: 10px;
  margin-bottom: 2rem;

  .tournament-item-settings {
    width: 4rem;
    margin-left: 2rem;
    padding: 0.5rem;

    :hover {
      cursor: pointer;
      background-color: var(--clr-black);
    }
  }

  .tournament-item {
    width: 40%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 0.3rem;
    padding-top: 0.3rem;
    margin-bottom: 0.3rem;
    margin-top: 0.3rem;
    cursor: pointer;
    border: 1px solid var(--clr-grey-d);
  }

  .tournament-item:hover {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }

  .tournament-item-selected {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
`;

export default TournamentSelector;
