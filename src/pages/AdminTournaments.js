import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavContext } from "../context/nav_context";
import { TfiAngleLeft } from "react-icons/tfi";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  current_tournament,
  api_v3_list_of_tournaments,
  api_v3_update_tournament_by_id,
  api_v3_create_tournament_by_id,
  api_v1_get_current_tournament,
  api_v1_update_current_tournament,
} from "../utils/constants";
import { Loading, TournamentSelector } from "../components";

const AdminTournaments = () => {
  const { user } = useNavContext();
  const [tournaments, setTournaments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTournament, setCurrentTournament] =
    useState(current_tournament);
  const [activeTournament, setActiveTournament] = useState(null);
  const [loadingState, setLoadingState] = useState({
    isLoading: false,
    error: null,
  });
  const [newTournament, setNewTournament] = useState({
    name: "",
    link: "",
    type: "",
    status: "private",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    setIsLoading(true);

    // Fetch list of tournaments
    const fetchTournaments = axios.get(api_v3_list_of_tournaments());

    // Fetch current active tournament
    const fetchActiveTournament = axios.get(api_v1_get_current_tournament());

    // Wait for both requests to complete
    Promise.all([fetchTournaments, fetchActiveTournament])
      .then(([tournamentsResponse, activeTournamentResponse]) => {
        const sortedTournaments = tournamentsResponse.data.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );
        setTournaments(sortedTournaments);

        // Set the active tournament
        if (
          activeTournamentResponse.data &&
          activeTournamentResponse.data.tournamentId
        ) {
          setActiveTournament(activeTournamentResponse.data.tournamentId);
        }

        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
        setIsLoading(false);
      });
  }, []);

  const handleRequest = (method, url, data, callback) => {
    setLoadingState({ isLoading: true, error: null });
    axios({ method, url, data })
      .then((response) => {
        setLoadingState({ isLoading: false, error: false });
        callback(response.data);
      })
      .catch((error) => {
        setLoadingState({ isLoading: false, error: true });
        console.error("Error:", error);
      });
  };

  // Función para enviar al servidor los cambios del torneo
  const handleSaveTournament = (tournamentId) => {
    const tournament = tournaments.find((t) => t.tournamentId === tournamentId);
    if (!tournament) return console.error("Tournament not found");

    handleRequest(
      "put",
      api_v3_update_tournament_by_id(tournamentId),
      { ...tournament, image: tournament.image || "" },
      (updatedTournament) => {
        console.log("Tournament updated successfully:", updatedTournament);
      }
    );
  };

  // Función para activar un torneo
  const handleActivateTournament = (tournamentId) => {
    handleRequest(
      "put",
      api_v1_update_current_tournament(),
      { tournamentId },
      (response) => {
        setActiveTournament(tournamentId);
        console.log("Tournament activated successfully:", response);
      }
    );
  };

  // Actualiza el estado local sin guardar automáticamente
  const updateTournamentField = (tournamentId, field, value) => {
    const newTournaments = tournaments.map((tournament) =>
      tournament.tournamentId === tournamentId
        ? { ...tournament, [field]: value }
        : tournament
    );
    setTournaments(newTournaments);
  };

  // Gestión local de periods
  const updatePeriodField = (tournamentId, index, field, value) => {
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId) {
        const updatedPeriods = tournament.periods
          ? [...tournament.periods]
          : [];
        updatedPeriods[index] = { ...updatedPeriods[index], [field]: value };
        return { ...tournament, periods: updatedPeriods };
      }
      return tournament;
    });
    setTournaments(newTournaments);
  };

  const addPeriod = (tournamentId) => {
    const newPeriod = {
      name: "",
      startDate: "",
      endDate: "",
      color: "#000000",
    };
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId) {
        const updatedPeriods = tournament.periods
          ? [...tournament.periods, newPeriod]
          : [newPeriod];
        return { ...tournament, periods: updatedPeriods };
      }
      return tournament;
    });
    setTournaments(newTournaments);
  };

  const removePeriod = (tournamentId, index) => {
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId && tournament.periods) {
        const updatedPeriods = [...tournament.periods];
        updatedPeriods.splice(index, 1);
        return { ...tournament, periods: updatedPeriods };
      }
      return tournament;
    });
    setTournaments(newTournaments);
  };

  // Gestión local de milestones
  const updateMilestoneField = (tournamentId, index, field, value) => {
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId) {
        const updatedMilestones = tournament.milestones
          ? [...tournament.milestones]
          : [];
        updatedMilestones[index] = {
          ...updatedMilestones[index],
          [field]: value,
        };
        return { ...tournament, milestones: updatedMilestones };
      }
      return tournament;
    });
    setTournaments(newTournaments);
  };

  const addMilestone = (tournamentId) => {
    const newMilestone = { name: "", date: "" };
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId) {
        const updatedMilestones = tournament.milestones
          ? [...tournament.milestones, newMilestone]
          : [newMilestone];
        return { ...tournament, milestones: updatedMilestones };
      }
      return tournament;
    });
    setTournaments(newTournaments);
  };

  const removeMilestone = (tournamentId, index) => {
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId && tournament.milestones) {
        const updatedMilestones = [...tournament.milestones];
        updatedMilestones.splice(index, 1);
        return { ...tournament, milestones: updatedMilestones };
      }
      return tournament;
    });
    setTournaments(newTournaments);
  };

  const createTournament = () => {
    handleRequest(
      "post",
      api_v3_create_tournament_by_id(),
      {
        ...newTournament,
        tournamentId: "",
        image: "",
        timeCreated: new Date().toISOString(),
        timeUpdated: new Date().toISOString(),
      },
      (createdTournament) => {
        setTournaments([...tournaments, createdTournament]);
        console.log("Tournament created successfully:", createdTournament);
      }
    );
  };

  if (!user) {
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  if (!user.isAdmin) {
    return (
      <Wrapper className="page section section-center">
        Lo siento majete, pero estás intentando acceder a donde no debes.
      </Wrapper>
    );
  }

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Wrapper>
      {loadingState.isLoading && (
        <LoadingOverlay>
          <div className="loading-content">
            <p>Guardando cambios...</p>
            <button
              onClick={() => setLoadingState({ isLoading: false, error: null })}
            >
              Cerrar
            </button>
          </div>
        </LoadingOverlay>
      )}

      {loadingState.error !== null && !loadingState.isLoading && (
        <LoadingOverlay>
          <div className="loading-content">
            {loadingState.error ? (
              <p>Hubo un error al guardar los cambios</p>
            ) : (
              <p>¡Cambios guardados correctamente!</p>
            )}
            <button
              onClick={() => setLoadingState({ isLoading: false, error: null })}
            >
              Cerrar
            </button>
          </div>
        </LoadingOverlay>
      )}

      <div className="title">
        <h2>Administrar Torneos</h2>
        <div className="underline"></div>
      </div>
      <div className="other-options">
        <Link to="/admin/" className="btn">
          <TfiAngleLeft />
          Admin Home
        </Link>
      </div>

      <TournamentSelector
        tournaments={tournaments}
        currentTournament={currentTournament}
        setCurrentTournament={setCurrentTournament}
        showSettings={false}
      />

      <Content>
        {tournaments
          .filter((tournament) => tournament.tournamentId === currentTournament)
          .map((tournament) => (
            <TournamentItems
              key={tournament.tournamentId}
              className={`tournament-item ${
                currentTournament === tournament.tournamentId
                  ? "tournament-item-selected"
                  : ""
              }`}
              onClick={() => setCurrentTournament(tournament.tournamentId)}
            >
              <div className="tournament-id">Id: {tournament.tournamentId}</div>
              <div className="tournament-fields">
                <Field>
                  Name:
                  <input
                    value={tournament.name || ""}
                    onChange={(e) =>
                      updateTournamentField(
                        tournament.tournamentId,
                        "name",
                        e.target.value
                      )
                    }
                  />
                </Field>
                <Field>
                  Link:
                  <input
                    value={tournament.link || ""}
                    onChange={(e) =>
                      updateTournamentField(
                        tournament.tournamentId,
                        "link",
                        e.target.value
                      )
                    }
                  />
                </Field>
                <Field>
                  Type:
                  <input
                    value={tournament.type || ""}
                    onChange={(e) =>
                      updateTournamentField(
                        tournament.tournamentId,
                        "type",
                        e.target.value
                      )
                    }
                  />
                </Field>
                <Field>
                  StartDate:
                  <input
                    type="datetime-local"
                    value={
                      tournament.startDate
                        ? tournament.startDate.substring(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      updateTournamentField(
                        tournament.tournamentId,
                        "startDate",
                        e.target.value
                      )
                    }
                  />
                </Field>
                <Field>
                  EndDate:
                  <input
                    type="datetime-local"
                    value={
                      tournament.endDate
                        ? tournament.endDate.substring(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      updateTournamentField(
                        tournament.tournamentId,
                        "endDate",
                        e.target.value
                      )
                    }
                  />
                </Field>
                <Field>
                  Status:
                  <select
                    value={tournament.status || ""}
                    onChange={(e) =>
                      updateTournamentField(
                        tournament.tournamentId,
                        "status",
                        e.target.value
                      )
                    }
                  >
                    <option value="private">private</option>
                    <option value="registers">registers</option>
                    <option value="registers-closed">registers-closed</option>
                    <option value="on going">on going</option>
                    <option value="playoffs">playoffs</option>
                    <option value="finished">finished</option>
                  </select>
                </Field>
              </div>

              {/* Gestión de periods */}
              <div className="periods">
                <h4>Periods</h4>
                {tournament.periods && tournament.periods.length > 0 ? (
                  tournament.periods.map((period, idx) => (
                    <div key={idx} className="period">
                      <Field>
                        Name:
                        <input
                          value={period.name || ""}
                          onChange={(e) =>
                            updatePeriodField(
                              tournament.tournamentId,
                              idx,
                              "name",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                      <Field>
                        Start Date:
                        <input
                          type="datetime-local"
                          value={
                            period.startDate
                              ? period.startDate.substring(0, 16)
                              : ""
                          }
                          onChange={(e) =>
                            updatePeriodField(
                              tournament.tournamentId,
                              idx,
                              "startDate",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                      <Field>
                        End Date:
                        <input
                          type="datetime-local"
                          value={
                            period.endDate
                              ? period.endDate.substring(0, 16)
                              : ""
                          }
                          onChange={(e) =>
                            updatePeriodField(
                              tournament.tournamentId,
                              idx,
                              "endDate",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                      <Field>
                        Color:
                        <input
                          type="color"
                          value={period.color || "#000000"}
                          onChange={(e) =>
                            updatePeriodField(
                              tournament.tournamentId,
                              idx,
                              "color",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                      <button
                        onClick={() =>
                          removePeriod(tournament.tournamentId, idx)
                        }
                      >
                        Eliminar Period
                      </button>
                    </div>
                  ))
                ) : (
                  <p>No hay periods.</p>
                )}
                <button onClick={() => addPeriod(tournament.tournamentId)}>
                  Agregar Period
                </button>
              </div>

              {/* Gestión de milestones */}
              <div className="milestones">
                <h4>Milestones</h4>
                {tournament.milestones && tournament.milestones.length > 0 ? (
                  tournament.milestones.map((milestone, idx) => (
                    <div key={idx} className="milestone">
                      <Field>
                        Name:
                        <input
                          value={milestone.name || ""}
                          onChange={(e) =>
                            updateMilestoneField(
                              tournament.tournamentId,
                              idx,
                              "name",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                      <Field>
                        Date:
                        <input
                          type="datetime-local"
                          value={
                            milestone.date
                              ? milestone.date.substring(0, 16)
                              : ""
                          }
                          onChange={(e) =>
                            updateMilestoneField(
                              tournament.tournamentId,
                              idx,
                              "date",
                              e.target.value
                            )
                          }
                        />
                      </Field>
                      <button
                        onClick={() =>
                          removeMilestone(tournament.tournamentId, idx)
                        }
                      >
                        Eliminar Milestone
                      </button>
                    </div>
                  ))
                ) : (
                  <p>No hay milestones.</p>
                )}
                <button onClick={() => addMilestone(tournament.tournamentId)}>
                  Agregar Milestone
                </button>
              </div>

              {/* Botones para guardar los cambios del torneo y activar/desactivar */}
              <div className="save-button">
                <button
                  className={`active-button ${
                    activeTournament === tournament.tournamentId
                      ? "is-active"
                      : "not-active"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleActivateTournament(tournament.tournamentId);
                  }}
                  disabled={activeTournament === tournament.tournamentId}
                >
                  {activeTournament === tournament.tournamentId
                    ? "Torneo Activo"
                    : "Activar Torneo"}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSaveTournament(tournament.tournamentId);
                  }}
                >
                  Guardar Cambios
                </button>
              </div>
            </TournamentItems>
          ))}

        {/* Sección para crear un nuevo torneo */}
        <div className="create-tournament">
          <h3>Crear Nuevo Torneo</h3>
          <Field>
            Name:
            <input
              value={newTournament.name}
              onChange={(e) =>
                setNewTournament({ ...newTournament, name: e.target.value })
              }
            />
          </Field>
          <Field>
            Link:
            <input
              value={newTournament.link}
              onChange={(e) =>
                setNewTournament({ ...newTournament, link: e.target.value })
              }
            />
          </Field>
          <Field>
            Type:
            <input
              value={newTournament.type}
              onChange={(e) =>
                setNewTournament({ ...newTournament, type: e.target.value })
              }
            />
          </Field>
          <Field>
            StartDate:
            <input
              type="datetime-local"
              value={newTournament.startDate}
              onChange={(e) =>
                setNewTournament({
                  ...newTournament,
                  startDate: e.target.value,
                })
              }
            />
          </Field>
          <Field>
            EndDate:
            <input
              type="datetime-local"
              value={newTournament.endDate}
              onChange={(e) =>
                setNewTournament({ ...newTournament, endDate: e.target.value })
              }
            />
          </Field>
          <Field>
            Status:
            <select
              value={newTournament.status}
              onChange={(e) =>
                setNewTournament({ ...newTournament, status: e.target.value })
              }
            >
              <option value="private">Private</option>
              <option value="registers">Registers</option>
              <option value="on going">On Going</option>
              <option value="finished">Finished</option>
            </select>
          </Field>
          <button className="btn" onClick={createTournament}>
            Crear Torneo
          </button>
        </div>
      </Content>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  margin: 2rem;
  .title {
    text-align: left;
    margin-bottom: 2rem;
  }
  .underline {
    width: 50px;
    height: 4px;
    background: var(--clr-primary);
    margin-left: 0;
    margin-bottom: 1rem;
  }
  .other-options {
    margin-bottom: 2rem;
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const TournamentItems = styled.div`
  padding: 1rem;
  border: 1px solid var(--clr-grey-1);
  border-radius: 10px;
  background-color: var(--clr-grey-d);
  color: var(--clr-grey-1);
  display: flex;
  flex-direction: column;
  gap: 1rem;

  .tournament-id {
    font-style: italic;
    font-size: small;
  }

  .tournament-fields {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .periods,
  .milestones {
    background: var(--clr-black);
    padding: 1rem;
    border-radius: 8px;
  }

  h4 {
    margin-bottom: 0.5rem;
  }

  .period,
  .milestone {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    margin-bottom: 0.5rem;
  }

  .save-button {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  button {
    padding: 0.3rem 0.6rem;
    background: var(--clr-primary);
    border: none;
    border-radius: 5px;
    color: #fff;
    cursor: pointer;
  }

  button:hover {
    background: var(--clr-primary-dark);
  }

  .active-button {
    background-color: var(--clr-grey-a);
  }

  .active-button.is-active {
    background-color: #28a745;
  }

  .active-button.not-active {
    border: 1px solid var(--clr-red);
  }

  .active-button:disabled {
    cursor: default;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 0.5rem;

  input,
  select {
    padding: 0.3rem;
    border: 1px solid var(--clr-grey-1);
    border-radius: 4px;
    background: var(--clr-white);
    color: var(--clr-black);
  }
`;

const LoadingOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;

  .loading-content {
    background-color: #fff;
    padding: 2rem;
    border-radius: 10px;
    text-align: center;
    p {
      color: var(--clr-black);
    }
  }
`;

export default AdminTournaments;
