import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { SlArrowRightCircle, SlPaypal } from "react-icons/sl";
import { LiaDiscord } from "react-icons/lia";
import axios from "axios";

import {
  CalendarHome,
  DivisionsList,
  Loading,
  PlayoffMatches,
} from "../components";

import {
  discordUrl,
  current_tournament,
  api_v3_get_tournament_by_id,
  api_v3_get_playoff_matches_by_tournament,
} from "../utils/constants";

const HomePage2024 = () => {
  const [divisionsInProgress, setDivisionsInProgress] = useState(true);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisionsCompleted, setDivisionsCompleted] = useState(false);
  const [divisions, setDivisions] = useState([]);

  const [playoffMatches, setPlayoffMatches] = useState([]);
  const [playoffInProgress, setPlayoffInProgress] = useState(true);
  const [playoffError, setPlayoffError] = useState(false);

  useEffect(() => {
    const loadDivisions = async () => {
      const url = api_v3_get_tournament_by_id(current_tournament);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divs = response.data.divisions.sort((a, b) =>
            a.sequence > b.sequence ? 1 : -1
          );
          setDivisions(divs);
          setDivisionsInProgress(false);
          setDivisionsError(false);
          setDivisionsCompleted(true);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setDivisionsInProgress(false);
          setDivisionsError(true);
          return false;
        }
      } catch (error) {
        setDivisionsInProgress(false);
        setDivisionsError(true);
        return false;
      }
    };

    loadDivisions();
  }, []);

  useEffect(() => {
    const loadPlayoffs = async () => {
      const url = api_v3_get_playoff_matches_by_tournament(current_tournament);

      try {
        setPlayoffInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const matches = response.data;
          setPlayoffMatches(matches);
          setPlayoffInProgress(false);
          setPlayoffError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setPlayoffInProgress(false);
          setPlayoffError(true);
          return false;
        }
      } catch (error) {
        setPlayoffInProgress(false);
        setPlayoffError(true);
        return false;
      }
    };
    loadPlayoffs();
  }, []);

  return (
    <Wrapper>
      {/* <Notifications>
        Inscripciones para la nueva temporada abiertas hasta el 1 de Marzo!
        <Link to={`/register/tournament/${current_tournament}`}>
          INSCRÍBETE AQUÍ
        </Link>
      </Notifications> */}

      <Notifications>
        Arranca la Jornada 4. Tenéis hasta el 09/Abr a las 23:59 para jugarla.
      </Notifications>
      <Row>
        <Column8Left>
          <Column1>
            <Label>2024 - Split 1</Label>
            <h4>Temporada 8</h4>
            <p>
              Ya está aquí la nueva temporada, como siempre cargada de
              novedades. Preparad vuestros teclados y ratones porque la
              competencia será feroz.
            </p>
            <br />
            <br />
            <br />
            <br />
            <Link to={`/tournament/${current_tournament}`}>
              <button className="btn2">
                <SlArrowRightCircle />
                Leer más
              </button>
            </Link>
          </Column1>
        </Column8Left>
        <Column2Right>
          <RowVertical>
            <Column1Mini style={{ backgroundColor: "var(--clr-violet)" }}>
              <h4>Ayúdanos</h4>
              <p>
                Tanto para la web como para los premios, necesitamos tu apoyo.
              </p>
              <Link to={`/donations`}>
                <button className="btn2">
                  <SlPaypal /> Donar
                </button>
              </Link>
            </Column1Mini>
            <Column1Mini style={{ borderColor: "var(--clr-violet)" }}>
              <h4>Únete a la comunidad</h4>
              <p>
                Únete a nuestro servidor de discord para estar al tanto de todas
                las novedades y torneos.
              </p>
              <button
                className="btn2"
                onClick={() => window.open(discordUrl, "_blank")}
              >
                <LiaDiscord /> Discord
              </button>
            </Column1Mini>
          </RowVertical>
        </Column2Right>
      </Row>
      <Row>
        <Column12>
          <Label>Temporada 8</Label>
          <h4>Divisiones</h4>
          {divisionsInProgress ? <Loading /> : ""}

          {divisionsCompleted && !divisionsError && !divisionsInProgress ? (
            <DivisionsList divisions={divisions} />
          ) : (
            ""
          )}
        </Column12>
      </Row>
      <Row>
        <Column12>
          <Label>Temporada 8</Label>
          <h4>Playoffs</h4>
          {playoffInProgress ? <Loading /> : ""}
          {playoffError ? (
            <p>
              Ha ocurrido un error cargando los partidos de playoff. Recarga la
              página
            </p>
          ) : (
            ""
          )}
          {!playoffInProgress && !playoffError && playoffMatches ? (
            <PlayoffMatches matches={playoffMatches} />
          ) : (
            ""
          )}
        </Column12>
      </Row>
      <Row>
        {divisionsCompleted && !divisionsError && !divisionsInProgress ? (
          <CalendarHome
            startDate={"12-02-2024 00:00:00"}
            endDate={"09-05-2024 00:00:00"}
            periods={[
              {
                startDate: "12-02-2024 00:00:00",
                endDate: "01-03-2024 00:00:00",
                color: "#818d08",
                name: "Inscripciones",
              },
              {
                startDate: "01-03-2024 00:00:00",
                endDate: "04-03-2024 00:00:00",
                color: "#414141",
                name: "",
              },
              {
                startDate: "05-03-2024 00:00:00",
                endDate: "23-04-2024 23:59:00",
                color: "#FF0000",
                name: "Liga regular",
              },
              {
                startDate: "24-04-2024 00:00:00",
                endDate: "07-05-2024 23:59:00",
                color: "#5865f2",
                name: "Playoffs",
              },
            ]}
            milestones={[
              {
                date: "01-03-2024 00:00:00",
                name: "Cierre inscripciones",
              },
              {
                date: "05-03-2024 00:00:00",
                name: "Inicio de jornada 1",
              },
              {
                date: "12-03-2024 00:00:00",
                name: "Inicio de jornada 2",
              },
              {
                date: "19-03-2024 00:00:00",
                name: "Fin de jornada 1",
              },
              {
                date: "19-03-2024 00:00:00",
                name: "Inicio de jornada 3",
              },
              {
                date: "26-03-2024 00:00:00",
                name: "Fin de jornada 2",
              },
              {
                date: "26-03-2024 00:00:00",
                name: "Inicio de jornada 4",
              },
              {
                date: "02-04-2024 00:00:00",
                name: "Fin de jornada 3",
              },
              {
                date: "02-04-2024 00:00:00",
                name: "Inicio de jornadas 5, 6 y 7",
              },
              {
                date: "09-04-2024 00:00:00",
                name: "Fin de jornada 4",
              },
              {
                date: "23-04-2024 00:00:00",
                name: "Fin de jornadas 5, 6 y 7",
              },
              {
                date: "24-04-2024 00:00:00",
                name: "Arranque de playoffs",
              },
              {
                date: "07-05-2024 00:00:00",
                name: "Fin de playoffs",
              },
            ]}
            tournamentId={current_tournament}
            divisions={divisions}
          />
        ) : (
          ""
        )}
      </Row>
    </Wrapper>
  );
};

const Label = styled.div`
  background-color: var(--clr-violet);
  width: 8rem;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 1rem;
  margin-bottom: 1rem;
  border-radius: 0.75rem;
`;

const RowVertical = styled.section`
  display: flex;
  flex-direction: column;
  min-height: 54vh;
  height: 100%;
  justify-content: space-between;

  @media (max-width: 1000px) {
    flex-direction: row;
    flex-wrap: wrap;
  }
`;

const Row = styled.section`
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 0.5vw;
  flex-wrap: wrap;

  @media (max-width: 1000px) {
    flex-direction: column;
  }
`;

const Notifications = styled.section`
  display: flex;
  width: 100%;
  display: flex;
  padding: 1rem;
  flex-wrap: wrap;
  background-color: var(--clr-primary);
  //background-color: var(--clr-dark-violet);

  display: flex;
  justify-content: center;
  align-items: center;

  a {
    margin-left: 1rem;
  }
  a:hover {
    color: var(--clr-primary-light-2);
  }

  @media (max-width: 800px) {
    flex-direction: column;
  }
`;

const Column1 = styled.div`
  border: 1px solid var(--clr-grey-9);
  border-radius: 0.75rem;
  padding: 1rem;
  min-height: 54vh;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;

  @media (max-width: 1000px) {
    width: 100%;
  }
`;

const Column1Mini = styled.div`
  border: 1px solid #2c2c2c;
  border-radius: 0.75rem;
  padding: 1rem;
  height: 26vh;
  display: flex;
  flex-direction: column;

  justify-content: center;

  @media (max-width: 1100px) {
    font-size: 0.8rem;

    h4 {
      font-size: 1rem;
    }
  }

  @media (max-width: 1000px) {
    width: 100%;
  }
`;

const Column8Left = styled.div`
  width: 61vw;
  margin-right: 1vw;
  margin-left: 0;
  @media (max-width: 1000px) {
    padding: 0.4rem;
    width: 100%;
  }
`;

const Column2Right = styled.div`
  width: 31vw;
  margin-left: 0vw;
  margin-right: 0;
  @media (max-width: 1000px) {
    padding: 0.4rem;
    width: 100%;
    margin-left: 0;
  }
`;

const Column12 = styled.div`
  width: 100%;
  border: 1px solid var(--clr-grey-9);
  border-radius: 0.75rem;
  padding: 1rem;
  min-height: 26vh;
  height: 100%;
  @media (max-width: 1000px) {
    padding: 0.4rem;
    width: 100%;
  }
`;

const Wrapper = styled.main`
  margin: 2rem;

  @media (max-width: 1000px) {
    margin: 0rem;
  }
`;

export default HomePage2024;
