import React, { useEffect, useState } from "react";
import styled from "styled-components";
/* import { Hero } from "../components"; */

import axios from "axios";

const HallOfFamePage = () => {
  const [tournaments, setTournaments] = useState([]);

  useEffect(() => {
    axios
      .get("https://lea-be-3-b751e0637183.herokuapp.com/api/v1/tournament/")
      .then((response) => {
        const sortedTournaments = response.data.sort((a, b) => {
          return new Date(b.startDate) - new Date(a.startDate);
        });
        setTournaments(sortedTournaments);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const groupTournamentsByYear = (tournaments) => {
    return tournaments.reduce((acc, tournament) => {
      const year = tournament.startDate
        ? new Date(tournament.startDate).getFullYear()
        : "Próximos torneos";
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(tournament);
      return acc;
    }, {});
  };

  const tournamentGroups = groupTournamentsByYear(tournaments);

  return (
    <Wrapper>
      <h1>Hall of Fame</h1>
      {Object.keys(tournamentGroups).map((year) => (
        <div key={year}>
          <h2>{year}</h2>
          <ul>
            {tournamentGroups[year].map((tournament) => (
              <li key={tournament.tournamentId}>{tournament.name}</li>
            ))}
          </ul>
        </div>
      ))}
    </Wrapper>
  );
};

const Wrapper = styled.main`
  background: var(--clr-primary-10);
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  h1 {
    font-size: 10rem;
  }
  h3 {
    text-transform: none;
    margin-bottom: 2rem;
  }
`;

export default HallOfFamePage;
