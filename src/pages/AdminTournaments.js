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
} from "../utils/constants";
import { Loading } from "../components";

const AdminTournaments = () => {
  const { user } = useNavContext();
  const [tournaments, setTournaments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTournament, setCurrentTournament] =
    useState(current_tournament);
  const [loadingState, setLoadingState] = useState({
    isLoading: false,
    error: null,
  });
  const [newTournament, setNewTournament] = useState({
    name: "",
    link: "",
    type: "",
    status: "private", // Valor por defecto
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    setIsLoading(true);
    axios
      .get(api_v3_list_of_tournaments())
      .then((response) => {
        const sortedTournaments = response.data.sort((a, b) => {
          return new Date(a.startDate) - new Date(b.startDate);
        });
        setTournaments(sortedTournaments);
        setIsLoading(false);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const updateTournament = (tournamentId, newTournaments) => {
    const tournament = newTournaments.find(
      (t) => t.tournamentId === tournamentId
    );

    if (!tournament) {
      console.error("Tournament not found");
      return;
    }

    setLoadingState({ isLoading: true, error: null });

    axios
      .put(api_v3_update_tournament_by_id(tournamentId), {
        tournamentId: tournament.tournamentId,
        image: tournament.image || "", // Por si no tienes campo image
        name: tournament.name,
        link: tournament.link,
        type: tournament.type,
        status: tournament.status,
        startDate: tournament.startDate,
        endDate: tournament.endDate,
      })
      .then((response) => {
        setLoadingState({ isLoading: false, error: false });
        console.log("Tournament updated successfully:", response.data);
      })
      .catch((error) => {
        setLoadingState({ isLoading: false, error: true });
        console.error("Error updating tournament:", error);
      });
  };

  const updateTournamentField = (tournamentId, field, value) => {
    const newTournaments = tournaments.map((tournament) => {
      if (tournament.tournamentId === tournamentId) {
        return {
          ...tournament,
          [field]: value,
        };
      }
      return tournament;
    });
    setTournaments(newTournaments);

    updateTournament(tournamentId, newTournaments);
  };

  const createTournament = () => {
    setLoadingState({ isLoading: true, error: null });

    axios
      .post(api_v3_create_tournament_by_id(), {
        ...newTournament,
        tournamentId: "", // El servidor debe generar esto
        image: "",
        timeCreated: new Date().toISOString(),
        timeUpdated: new Date().toISOString(),
      })
      .then((response) => {
        setLoadingState({ isLoading: false, error: false });
        console.log("Tournament created successfully:", response.data);

        // Actualiza la lista de torneos
        setTournaments([...tournaments, response.data]);
      })
      .catch((error) => {
        setLoadingState({ isLoading: false, error: true });
        console.error("Error creating tournament:", error);
      });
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
        Lo siento majete pero estás intentando acceder a donde no debes.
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
        <h2>Create tournament</h2>
        <div className="underline"></div>
      </div>
      <div className="other-options">
        <Link to="/admin/" className="btn">
          <TfiAngleLeft />
          Admin Home
        </Link>
      </div>

      <Content>
        {tournaments.map((tournament) => {
          return (
            <TournamentItems
              key={tournament.tournamentId}
              className={`tournament-item ${
                currentTournament === tournament.tournamentId
                  ? "tournament-item-selected"
                  : ""
              }`}
              onClick={() => setCurrentTournament(tournament.tournamentId)}
            >
              <Field>
                Name:
                <input
                  value={tournament.name ? tournament.name : ""}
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
                  value={tournament.link ? tournament.link : ""}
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
                  value={tournament.type ? tournament.type : ""}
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
                  value={tournament.startDate ? tournament.startDate : ""}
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
                  value={tournament.endDate ? tournament.endDate : ""}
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
                  value={tournament.status ? tournament.status : ""}
                  onChange={(e) =>
                    updateTournamentField(
                      tournament.tournamentId,
                      "status",
                      e.target.value
                    )
                  }
                >
                  <option value="private">Private</option>
                  <option value="registers">Registers</option>
                  <option value="on going">On Going</option>
                  <option value="finished">Finished</option>
                </select>
              </Field>
            </TournamentItems>
          );
        })}
        <div className="create-tournament">
          <h3>Create New Tournament</h3>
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
            Create Tournament
          </button>
        </div>
      </Content>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  margin: 2rem;

  .title {
    text-align: left;
    margin-bottom: 4rem;
  }
  .underline {
    margin-left: 0;
  }
  .error {
    width: 100%;
    height: 60vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .other-options {
    margin-bottom: 4rem;
  }
`;

const Content = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;

  .options {
    background-color: var(--clr-grey-c);
    border: 2px solid var(--clr-grey-d);
    border-radius: 10px;
    margin: 1rem;
    padding: 1rem;
    height: 14rem;
    width: 24rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    p {
      margin: 0.5rem;
      font-size: 0.9rem;
      font-style: italic;
    }
  }
  .icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 8rem;
    height: 8rem;
    > * {
      width: 3rem;
      height: 3rem;
    }
  }
`;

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
  margin-top: 1rem;
  margin-bottom: 1rem;
  padding: 0.8rem;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0.5rem;
  input {
    background: transparent;
    height: 2rem;
    width: 80%;
    border: 0;
    border-bottom: 1px solid var(--clr-grey-1);
    outline: 0;
    color: var(--clr-grey-1);
    transition: border-color 0.2s;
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
    background-color: white;
    color: var(--clr-black);
    padding: 2rem;
    border-radius: 10px;
    text-align: center;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);

    p {
      margin-bottom: 1.5rem;
      font-size: 1.2rem;
      color: var(--clr-black);
    }

    button {
      padding: 0.5rem 1rem;
      background-color: var(--clr-grey-3);
      color: var(--clr-black);
      border: 1px solid var(--clr-violet);
      border-radius: 5px;
      cursor: pointer;
      font-size: 1rem;
    }

    button:hover {
      background-color: var(--clr-grey-5);
    }
  }
`;

export default AdminTournaments;
