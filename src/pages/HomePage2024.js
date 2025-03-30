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
  Streamings,
} from "../components";

import {
  discordUrl,
  api_v1_get_current_tournament,
  api_v3_get_tournament_by_id,
  api_v3_get_playoff_matches_by_tournament,
} from "../utils/constants";

const HomePage2024 = () => {
  const [divisionsInProgress, setDivisionsInProgress] = useState(false);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisionsCompleted, setDivisionsCompleted] = useState(false);
  const [divisions, setDivisions] = useState([]);
  const [tournament, setTournament] = useState({});
  const [currentTournamentId, setCurrentTournamentId] = useState("");
  const [isLoadingCurrentTournament, setIsLoadingCurrentTournament] =
    useState(true);

  const [playoffMatches, setPlayoffMatches] = useState([]);
  const [playoffInProgress, setPlayoffInProgress] = useState(false);
  const [playoffError, setPlayoffError] = useState(false);

  // Obtener el ID del torneo actual desde la API
  useEffect(() => {
    const fetchCurrentTournament = async () => {
      try {
        setIsLoadingCurrentTournament(true);
        const response = await axios.get(api_v1_get_current_tournament());
        if (response.status === 200 && response.data.tournamentId) {
          setCurrentTournamentId(response.data.tournamentId);
        } else {
          console.error("Error al obtener el torneo actual:", response);
        }
      } catch (error) {
        console.error("Error al obtener el torneo actual:", error);
      } finally {
        setIsLoadingCurrentTournament(false);
      }
    };

    fetchCurrentTournament();
  }, []);

  // Cargar las divisiones una vez que tengamos el ID del torneo actual
  useEffect(() => {
    const loadDivisions = async () => {
      if (!currentTournamentId) return;

      const url = api_v3_get_tournament_by_id(currentTournamentId);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divs = response.data.divisions.sort((a, b) =>
            a.sequence > b.sequence ? 1 : -1
          );
          setTournament(response.data);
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
  }, [currentTournamentId]);

  useEffect(() => {
    const loadPlayoffs = async () => {
      if (!currentTournamentId) return;

      const url = api_v3_get_playoff_matches_by_tournament(currentTournamentId);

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
    if (
      tournament.status &&
      !["private", "registers", "registers-closed", "on going"].includes(
        tournament.status
      )
    ) {
      loadPlayoffs();
    }
  }, [tournament, currentTournamentId]);

  // Si estamos cargando el torneo actual, mostramos un indicador de carga
  if (isLoadingCurrentTournament) {
    return <Loading />;
  }

  return (
    <Wrapper>
      {tournament.status === "registers" ? (
        <Notifications>
          Inscripciones para la nueva temporada abiertas hasta el 27 de Abril a
          las 20:00!
          <Link to={`/register/tournament/${currentTournamentId}`}>
            INSCRÍBETE AQUÍ
          </Link>
        </Notifications>
      ) : (
        ""
      )}

      {/* <Videos>
        <div>¿Quién será "el-que-no-puede-ser-nombrado"?</div>
        <div className="videos-container">
          
        </div>
      </Videos> */}
      {/* <Row>
        <Streamings tournamentId={currentTournamentId} />
      </Row> */}

      {/* <Notifications>Empiezan los playoff!</Notifications> */}
      <Row>
        <Column8Left>
          <Column1>
            <Label>
              {tournament.startDate ? tournament.startDate.slice(0, 4) : ""}
            </Label>
            <h4>{tournament.name}</h4>
            <p>
              Ya está aquí la nueva temporada, como siempre cargada de
              novedades. Preparad vuestros teclados y ratones porque la
              competencia será feroz.
            </p>
            <br />
            <br />
            <br />
            <br />
            <div className="buttons-container">
              <Link to={`/tournament/${currentTournamentId}`}>
                <button className="btn2">
                  <SlArrowRightCircle />
                  Leer más
                </button>
              </Link>
              {tournament.status === "registers" ? (
                <Link to={`/register/tournament/${currentTournamentId}`}>
                  <button className="btn2">
                    <SlArrowRightCircle />
                    Inscríbete ya
                  </button>
                </Link>
              ) : (
                ""
              )}
              <Link to={`/register/${currentTournamentId}/streamer`}>
                <button className="btn2">
                  <SlArrowRightCircle />
                  Registrate como streamer
                </button>
              </Link>
            </div>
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
      {tournament.status &&
      tournament.status !== "private" &&
      tournament.status !== "registers" &&
      tournament.status !== "registers-closed" ? (
        <Row>
          <Column12>
            <Label>{tournament.name}</Label>
            <h4>Divisiones</h4>
            {divisionsInProgress ? <Loading /> : ""}

            {divisionsCompleted && !divisionsError && !divisionsInProgress ? (
              <DivisionsList divisions={divisions} />
            ) : (
              ""
            )}
          </Column12>
        </Row>
      ) : (
        ""
      )}
      {tournament.status &&
      tournament.status !== "private" &&
      tournament.status !== "registers" &&
      tournament.status !== "registers-closed" &&
      tournament.status !== "on going" ? (
        <Row>
          <Column12>
            <Label>{tournament.name}</Label>
            <h4>Playoffs</h4>
            {playoffInProgress ? <Loading /> : ""}
            {playoffError ? (
              <p>
                Ha ocurrido un error cargando los partidos de playoff. Recarga
                la página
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
      ) : (
        ""
      )}
      <Row>
        {tournament &&
        tournament.startDate &&
        tournament.endDate &&
        tournament.milestones &&
        tournament.periods &&
        !divisionsError &&
        !divisionsInProgress ? (
          <CalendarHome
            startDate={tournament.startDate}
            endDate={tournament.endDate}
            periods={tournament.periods}
            milestones={tournament.milestones}
            tournamentId={tournament.tournamentId || currentTournamentId}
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
  .buttons-container {
    display: flex;

    a {
      margin-right: 1rem;
    }
  }

  @media (max-width: 1000px) {
    margin: 0rem;
  }
`;

export default HomePage2024;
