import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { api_v3_list_of_tournaments } from "../utils/constants";
import { SlArrowRightCircle } from "react-icons/sl";

import axios from "axios";

const HallOfFamePage = () => {
  const [tournaments, setTournaments] = useState([]);

  useEffect(() => {
    axios
      .get(api_v3_list_of_tournaments())
      .then((response) => {
        const sortedTournaments = response.data.sort((a, b) => {
          return new Date(a.startDate) - new Date(b.startDate);
        });
        setTournaments(sortedTournaments);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const groupTournamentsByYear = (tournaments) => {
    return tournaments
      .filter(
        (tournament) =>
          tournament.status === "finished" && tournament.type === "LEA"
      )
      .reduce((acc, tournament) => {
        const year = tournament.startDate
          ? new Date(tournament.startDate).getFullYear()
          : "";
        if (!acc[year]) {
          acc[year] = [];
        }
        acc[year].push(tournament);
        return acc;
      }, {});
  };

  const getMonthName = (dateString) => {
    const date = new Date(dateString);
    const monthName = date.toLocaleString("es-ES", { month: "long" });
    const monthNameCamelCase =
      monthName.charAt(0).toUpperCase() + monthName.slice(1);

    return monthNameCamelCase;
  };

  const tournamentGroups = groupTournamentsByYear(tournaments);

  return (
    <Wrapper>
      <h2>Hall of Fame</h2>
      <p>En breve añadiremos el resto de temporadas antiguas.</p>
      <div className="tournaments">
        {Object.keys(tournamentGroups).map((year) => (
          <div key={year}>
            <h2>{year}</h2>

            <ul>
              {tournamentGroups[year].map((tournament) => (
                <TournamentContainer key={tournament.tournamentId}>
                  <h4>{tournament.name}</h4>
                  <p>
                    {getMonthName(tournament.startDate)} -{" "}
                    {getMonthName(tournament.endDate)}
                  </p>
                  {tournament.link ? (
                    <Link to={tournament.link}>
                      <button className="btn2">
                        <SlArrowRightCircle />
                        Ver más
                      </button>
                    </Link>
                  ) : (
                    ""
                  )}
                </TournamentContainer>
              ))}
            </ul>
          </div>
        ))}
      </div>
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

  .tournaments {
    display: flex;
    flex-direction: column;
    justify-content: left;
    align-items: flex-start;
    width: 100%;
    padding-left: 3rem;
    padding-right: 3rem;

    h2 {
      text-align: left;
    }
  }
`;

const TournamentContainer = styled.div`
  padding: 2rem;
  margin: 2rem;
  width: 20rem;
  height: 20rem;
  border-radius: 1rem;
  border: solid 1px var(--clr-violet);
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  align-items: flex-start;
`;

export default HallOfFamePage;
