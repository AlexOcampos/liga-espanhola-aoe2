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
        const sortedTournaments = response.data.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );
        setTournaments(sortedTournaments);
        setIsLoading(false);
      })
      .catch((error) => console.error("Error fetching data:", error));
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

  const updateTournament = (tournamentId, newTournaments) => {
    const tournament = newTournaments.find(
      (t) => t.tournamentId === tournamentId
    );
    if (!tournament) return console.error("Tournament not found");

    handleRequest(
      "put",
      api_v3_update_tournament_by_id(tournamentId),
      {
        ...tournament,
        image: tournament.image || "", // Por si no tienes campo image
      },
      (updatedTournament) => {
        console.log("Tournament updated successfully:", updatedTournament);
      }
    );
  };

  const updateTournamentField = (tournamentId, field, value) => {
    const newTournaments = tournaments.map((tournament) =>
      tournament.tournamentId === tournamentId
        ? { ...tournament, [field]: value }
        : tournament
    );
    setTournaments(newTournaments);
    updateTournament(tournamentId, newTournaments);
  };

  const createTournament = () => {
    handleRequest(
      "post",
      api_v3_create_tournament_by_id(),
      {
        ...newTournament,
        tournamentId: "", // El servidor debe generar esto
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
        <h2>Create Tournament</h2>
        <div className="underline"></div>
      </div>
      <div className="other-options">
        <Link to="/admin/" className="btn">
          <TfiAngleLeft />
          Admin Home
        </Link>
      </div>

      <Content>
        {tournaments.map((tournament) => (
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
                  value={tournament.startDate || ""}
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
                  value={tournament.endDate || ""}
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
          </TournamentItems>
        ))}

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
  .other-options {
    margin-bottom: 4rem;
  }
`;

const Content = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
`;

const TournamentItems = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;

  justify-content: space-evenly;
  align-items: center;
  padding-left: 2rem;
  padding-right: 2rem;
  background-color: var(--clr-grey-d);
  border-radius: 10px;
  margin-top: 1rem;
  margin-bottom: 1rem;
  padding: 0.8rem;

  .tournament-id {
    font-style: italic;
    font-size: small;
    color: var(--clr-grey-4);
  }
  .tournament-fields {
    display: flex;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0.5rem;
  input,
  select {
    background: transparent;
    height: 2rem;
    width: 80%;
    border: 0;
    border-bottom: 1px solid var(--clr-grey-1);
    outline: 0;
    color: var(--clr-grey-1);
    transition: border-color 0.2s;
  }

  select option {
    background-color: var(--clr-white);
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
