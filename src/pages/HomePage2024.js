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
import { useNavContext } from "../context/nav_context";

import {
  discordUrl,
  api_v1_get_current_tournament,
  api_v3_get_tournament_by_id,
  api_v3_get_playoff_matches_by_tournament,
  api_v3_list_of_tournaments,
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

  // Hooks must be at the top level
  const { user } = useNavContext();
  const [isPrivateAdminView, setIsPrivateAdminView] = useState(false);

  // Obtener el ID del torneo actual desde la API
  useEffect(() => {
    const fetchCurrentTournament = async () => {
      try {
        setIsLoadingCurrentTournament(true);
        // 1. Get the configured "current" tournament
        const currentResponse = await axios.get(
          api_v1_get_current_tournament()
        );
        let targetTournamentId = "";

        if (currentResponse.status === 200 && currentResponse.data.tournamentId) {
          targetTournamentId = currentResponse.data.tournamentId;
        }

        if (targetTournamentId) {
          // 2. Check its status
          try {
            const detailsResponse = await axios.get(api_v3_get_tournament_by_id(targetTournamentId));
            if (detailsResponse.status === 200) {
              const tournamentData = detailsResponse.data;

              if (tournamentData.status === 'private') {
                if (user && user.isAdmin) {
                  // Admin: Show private tournament with warning
                  setCurrentTournamentId(targetTournamentId);
                  setIsPrivateAdminView(true);
                  setIsLoadingCurrentTournament(false);
                  return;
                } else {
                  // Not Admin: Fallback to finding the latest public tournament
                  // Pass through to the search logic below
                }
              } else {
                // Public: Show normally
                setCurrentTournamentId(targetTournamentId);
                setIsPrivateAdminView(false);
                setIsLoadingCurrentTournament(false);
                return;
              }
            }
          } catch (err) {
            console.error("Error checking tournament status", err);
            // On error, try to fall back or just continue to search
          }
        }

        // 3. Fallback: Search for the latest public tournament
        const response = await axios.get(api_v3_list_of_tournaments());
        if (response.status === 200 && response.data) {
          const tournaments = response.data;
          const filteredTournaments = tournaments.filter(
            (t) => t.status !== "private"
          );

          filteredTournaments.sort((a, b) => {
            const endDateA = a.endDate ? new Date(a.endDate).getTime() : 0;
            const endDateB = b.endDate ? new Date(b.endDate).getTime() : 0;

            if (endDateB !== endDateA) {
              return endDateB - endDateA;
            }

            const startDateA = a.startDate
              ? new Date(a.startDate).getTime()
              : 0;
            const startDateB = b.startDate
              ? new Date(b.startDate).getTime()
              : 0;
            return startDateB - startDateA;
          });

          if (filteredTournaments.length > 0) {
            setCurrentTournamentId(filteredTournaments[0].tournamentId);
            setIsPrivateAdminView(false);
          }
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
  }, [user]);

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

  const getInscripcionesDateStr = () => {
    try {
      if (!tournament || !tournament.periods) return "27 de Abril a las 20:00";
      const inscripcionesPeriod = tournament.periods.find((p) => p.name === "Inscripciones");
      if (!inscripcionesPeriod || !inscripcionesPeriod.endDate) return "27 de Abril a las 20:00";

      const date = new Date(inscripcionesPeriod.endDate);
      const day = date.getDate();
      const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      const month = months[date.getMonth()];
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");

      return `${day} de ${month} a las ${hours}:${minutes}`;
    } catch (e) {
      return "27 de Abril a las 20:00";
    }
  };

  // Si estamos cargando el torneo actual, mostramos un indicador de carga
  if (isLoadingCurrentTournament) {
    return <Loading />;
  }

  return (
    <Wrapper>
      {isPrivateAdminView && (
        <AdminBanner>visible solo para admins</AdminBanner>
      )}

      {tournament.status === "registers" ? (
        <Notifications className="gradient-banner">
          <span>Inscripciones para la nueva temporada abiertas hasta el <strong>{getInscripcionesDateStr()}</strong>!</span>
          <Link to={`/register/tournament/${currentTournamentId}`}>
            <button className="btn-premium" style={{ border: "1px solid var(--clr-primary)" }}>INSCRÍBETE AQUÍ</button>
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
          <Column1 className="hero-overlay glass-card" isPrivateView={isPrivateAdminView}>
            <Label>
              {tournament.startDate ? tournament.startDate.slice(0, 4) : ""}
            </Label>
            <h4 className="gradient-text" style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>{tournament.name}</h4>
            <p style={{ fontSize: "1.1rem", opacity: 0.9 }}>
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
                <button className="btn-premium">
                  <SlArrowRightCircle />
                  Leer más
                </button>
              </Link>
              {tournament.status === "registers" ? (
                <Link to={`/register/tournament/${currentTournamentId}`}>
                  <button className="btn-premium">
                    <SlArrowRightCircle />
                    Inscríbete ya
                  </button>
                </Link>
              ) : (
                ""
              )}
              <Link to={`/register/${currentTournamentId}/streamer`}>
                <button className="btn-premium">
                  <SlArrowRightCircle />
                  Registrate como streamer
                </button>
              </Link>
            </div>
          </Column1>
        </Column8Left>
        <Column2Right>
          <RowVertical>
            <Column1Mini className="glass-card" style={{ borderColor: "var(--clr-violet)" }}>
              <h4 className="gradient-text">Ayúdanos</h4>
              <p>
                Tanto para la web como para los premios, necesitamos tu apoyo.
              </p>
              <Link to={`/donations`}>
                <button className="btn-premium">
                  <SlPaypal /> Donar
                </button>
              </Link>
            </Column1Mini>
            <Column1Mini className="glass-card" style={{ borderColor: "var(--clr-discord)" }}>
              <h4 className="gradient-text">Únete a la comunidad</h4>
              <p>
                Únete a nuestro servidor de discord para estar al tanto de todas
                las novedades y torneos.
              </p>
              <button
                className="btn-premium"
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
          <Column12 isPrivateView={isPrivateAdminView}>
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
            isPrivate={isPrivateAdminView}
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
  padding: 1rem;
  flex-wrap: wrap;
  /* background-color: var(--clr-primary); fallback if gradient fails */
  color: white;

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
  border: 1px solid ${(props) => (props.isPrivateView ? "yellow" : "transparent")};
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
  border: 1px solid transparent;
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
  border: 1px solid ${(props) => (props.isPrivateView ? "yellow" : "var(--clr-grey-9)")};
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

const AdminBanner = styled.div`
  width: 100%;
  background-color: rgba(255, 255, 0, 0.2);
  border: 1px solid yellow;
  color: yellow;
  text-align: center;
  padding: 0.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  border-radius: 0.75rem;
  text-transform: uppercase;
`;

export default HomePage2024;
