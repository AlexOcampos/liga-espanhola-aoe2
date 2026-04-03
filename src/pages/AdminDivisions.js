import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";
import {
  api_v3_get_tournament_by_id,
  api_v3_update_division_by_id,
  api_v3_publish_matches_by_league_day,
  api_v3_create_division,
} from "../utils/constants";
import { TfiAngleLeft } from "react-icons/tfi";
import { Loading } from "../components";
import PlayoffGenerationModal from "../components/admin/PlayoffGenerationModal";

const AdminDivisions = () => {
  const { tournamentId } = useParams();
  const { user, accessToken } = useNavContext();

  const [divisionsInProgress, setDivisionsInProgress] = useState(false);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisions, setDivisions] = useState([]);
  const [isCreatingDivisions, setIsCreatingDivisions] = useState(false);
  const [selectedDivisionForPlayoffs, setSelectedDivisionForPlayoffs] =
    useState(null);

  const [publishLeagueDayBtnInProgress, setPublishLeagueDayBtnInProgress] =
    useState(false);
  const [publishLeagueDayBtnError, setPublishLeagueDayBtnError] =
    useState(false);
  const [publishLeagueDayBtnDone, setPublishLeagueDayBtnDone] = useState(false);

  useEffect(() => {
    const loadDivisions = async () => {
      const url = api_v3_get_tournament_by_id(tournamentId);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divs = response.data.divisions.sort((a, b) =>
            a.sequence > b.sequence ? 1 : -1
          );
          console.log(divs);
          setDivisions(divs);
          setDivisionsInProgress(false);
          setDivisionsError(false);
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
    if (tournamentId) loadDivisions();
  }, [tournamentId]);

  useEffect(() => {
    if (publishLeagueDayBtnDone) {
      setTimeout(function () {
        setPublishLeagueDayBtnDone(false);
      }, 3000);
    }
  }, [publishLeagueDayBtnDone]);

  const createDivisions = async (tournamentId) => {
    setIsCreatingDivisions(true);
    const divisions = [
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/paladines.png",
        name: "Paladines",
        sequence: 1,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/campeones.png",
        name: "Campeones",
        sequence: 2,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/mandobles.png",
        name: "Mandobles",
        sequence: 3,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/espadas-largas.png",
        name: "Espadas Largas",
        sequence: 4,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/hombres-de-armas.png",
        name: "Hombre de Armas",
        sequence: 5,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/alabarderos.png",
        name: "Alabarderos",
        sequence: 6,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/milicias.png",
        name: "Milicias",
        sequence: 7,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/piqueros.png",
        name: "Piqueros",
        sequence: 8,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
      {
        tournamentId: tournamentId,
        image:
          "https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/lanceros.png",
        name: "Lanceros",
        sequence: 9,
        groups: [{ name: "Grupo único", type: "REGULAR_LEAGUE" }],
      },
    ];

    try {
      for (const division of divisions) {
        const response = await axios.post(api_v3_create_division(), division);
        console.log(`Created division ${division.name}:`, response.data);
      }

      // Reload divisions
      const url = api_v3_get_tournament_by_id(tournamentId);
      const response = await axios.get(url);
      if (response.status === 200) {
        const divs = response.data.divisions.sort((a, b) =>
          a.sequence > b.sequence ? 1 : -1
        );
        setDivisions(divs);
      }
    } catch (error) {
      console.error("Error creating divisions:", error);
    } finally {
      setIsCreatingDivisions(false);
    }
  };

  if (!user) {
    console.log(user);
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a esta página.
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

  if (divisionsInProgress) {
    return (
      <Wrapper>
        <div className="loading">
          <div className="lds-dual-ring"></div>
        </div>
      </Wrapper>
    );
  }

  if (divisionsError) {
    return (
      <Wrapper>
        <div className="error">
          Ha ocurrido un error cargando las divisiones
        </div>
      </Wrapper>
    );
  }

  if (!divisions || divisions.length === 0) {
    return (
      <Wrapper>
        <div className="title">
          <h2>Admin divisions</h2>
          <div className="underline"></div>
        </div>
        <div className="no-divisions">
          <h3>¿No hay divisiones aún?</h3>
          {isCreatingDivisions ? (
            <div className="loading">
              <Loading />
              <p>Creando divisiones...</p>
            </div>
          ) : (
            <button
              className="btn"
              onClick={() => createDivisions(tournamentId)}
            >
              Crear divisiones
            </button>
          )}
        </div>
      </Wrapper>
    );
  }

  const addGroupToDivision = async (divisionId) => {
    console.log(`addGroupToDivision :: divisionId: ${divisionId}`);

    // Clonar el estado actual para evitar mutaciones directas
    const updatedDivisions = divisions.map((division) => {
      if (division.divisionId === divisionId) {
        if (!division.groups || division.groups.length === 0) {
          // Si no hay grupos, agregar "Grupo único"
          division.groups = [{ name: "Grupo único", type: "REGULAR_LEAGUE" }];
        } else {
          // Si ya hay un grupo y es "Grupo único", cambiar su nombre a "Grupo A"
          if (
            division.groups.length === 1 &&
            division.groups[0].name === "Grupo único"
          ) {
            division.groups[0].name = "Grupo A";
          }
          // Agregar el siguiente grupo en la secuencia (Grupo A, Grupo B, etc.)
          const nextGroupLetter = String.fromCharCode(
            65 + division.groups.length
          ); // 65 es el código ASCII para 'A'
          division.groups.push({
            name: `Grupo ${nextGroupLetter}`,
            type: "REGULAR_LEAGUE",
          });
        }
      }
      return division;
    });

    // Actualizar el estado con las divisiones modificadas
    setDivisions(updatedDivisions);

    // Encontrar la división actualizada para enviar al servidor
    const divisionToUpdate = updatedDivisions.find(
      (division) => division.divisionId === divisionId
    );

    console.log(divisionToUpdate);

    if (divisionToUpdate) {
      try {
        // Realizar la solicitud PUT para actualizar la división en el servidor
        const response = await axios.put(
          api_v3_update_division_by_id(divisionId),
          divisionToUpdate
        );
        console.log("División actualizada con éxito:", response.data);
      } catch (error) {
        console.error("Error al actualizar la división:", error);
      }
    }
  };

  const removeGroupFromDivision = async (divisionId) => {
    console.log(`removeGroupFromDivision :: divisionId: ${divisionId}`);

    const updatedDivisions = divisions.map((division) => {
      if (division.divisionId === divisionId) {
        // Asegurarse de que hay grupos para eliminar
        if (division.groups && division.groups.length > 0) {
          // Eliminar el último grupo
          division.groups.pop();

          // Si después de eliminar solo queda un grupo, renombrarlo a "Grupo único"
          if (division.groups.length === 1) {
            division.groups[0].name = "Grupo único";
          }
        }
      }
      return division;
    });

    // Actualizar el estado con las divisiones modificadas
    setDivisions(updatedDivisions);

    // Encontrar la división actualizada para enviar al servidor
    const divisionToUpdate = updatedDivisions.find(
      (division) => division.divisionId === divisionId
    );

    if (divisionToUpdate) {
      try {
        // Realizar la solicitud PUT para actualizar la división en el servidor
        const response = await axios.put(
          api_v3_update_division_by_id(divisionId),
          divisionToUpdate
        );
        console.log("División actualizada con éxito:", response.data);
      } catch (error) {
        console.error("Error al actualizar la división:", error);
      }
    }
  };

  const publishLeagueDay = async (leagueDay) => {
    try {
      setPublishLeagueDayBtnInProgress(true);
      setPublishLeagueDayBtnError(false);
      setPublishLeagueDayBtnDone(false);
      var access_token = accessToken || localStorage.getItem("access_token");
      if (!access_token) {
        console.error(
          `AdminGroupPlayerList :: publishLeagueDay -> it's necessary be logged`
        );
        return false;
      }
      const config = {
        headers: { Authorization: `Bearer ${access_token}` },
      };

      console.log(`leagueDay: ${leagueDay}`);
      console.log(divisions);
      for (var i = 0; i < divisions.length; i++) {
        console.log(`division: ${divisions[i].name}`);
        for (var j = 0; j < divisions[i].groups.length; j++) {
          console.log(
            `publish -> /tournament/${divisions[i].tournamentId}/division/${divisions[i].divisionId}/group/${divisions[i].groups[j].groupId}/leagueDay/${leagueDay}`
          );
          const url = api_v3_publish_matches_by_league_day(
            divisions[i].tournamentId,
            divisions[i].divisionId,
            divisions[i].groups[j].groupId,
            leagueDay
          );
          const response = await axios.put(url, config);
          if (response.status === 200) {
            continue;
          } else {
            setPublishLeagueDayBtnInProgress(false);
            setPublishLeagueDayBtnError(true);
            console.log(
              `(${response.status}) response: ${JSON.stringify(response.data)}`
            );
            return false;
          }
        }
      }
      setPublishLeagueDayBtnDone(true);
      setPublishLeagueDayBtnInProgress(false);
      setPublishLeagueDayBtnError(false);
    } catch (error) {
      setPublishLeagueDayBtnInProgress(false);
      setPublishLeagueDayBtnError(true);
      return false;
    }
  };

  return (
    <Wrapper>
      <article>
        <div className="title">
          <h2>Admin divisions</h2>
          <div className="underline"></div>
        </div>
        <div className="other-options">
          <Link to="/admin/" className="btn">
            <TfiAngleLeft />
            Admin Home
          </Link>
        </div>
        <AdminActions>
          <h4>Publicar jornada</h4>
          {publishLeagueDayBtnInProgress ? <Loading /> : ""}
          {publishLeagueDayBtnError ? (
            <div style={{ backgroundColor: "var(--clr-red)" }}>
              Ha ocurrido un error publicando la jornada
            </div>
          ) : (
            ""
          )}
          {publishLeagueDayBtnDone ? (
            <div style={{ backgroundColor: "var(--clr-green-dark)" }}>
              Se ha publicado la jornada correctamente
            </div>
          ) : (
            ""
          )}
          <div style={{ margin: 0 }}>
            {!publishLeagueDayBtnInProgress ? (
              <p>
                Publica una jornada en todas las divisiones y grupos. CUIDADO!
                no tiene marcha atrás.
              </p>
            ) : (
              ""
            )}
            {!publishLeagueDayBtnInProgress ? (
              <div className="buttonsPublishLeagueDay">
                {[1, 2, 3, 4, 5, 6, 7].map((key) => {
                  return (
                    <div
                      className="btn"
                      key={`publishLeagueDay-${key}`}
                      onClick={() => publishLeagueDay(key)}
                    >
                      Publicar jornada {key}
                    </div>
                  );
                })}
              </div>
            ) : (
              ""
            )}
          </div>
        </AdminActions>
        <div>
          {divisions.map((division) => {
            return (
              <Division key={division.divisionId}>
                <img src={division.image} alt={division.name} />
                <div className="div-name">
                  <span>{division.name}</span>
                </div>
                <div className="group-list">
                  {division.groups.map((group) => {
                    return (
                      <span
                        key={`${division.divisionId}-${group.groupId}-${group.name}`}
                      >
                        <Link
                          to={`/admin/tournament/${tournamentId}/division/${division.divisionId}/group/${group.groupId}`}
                        >
                          {group.name}
                        </Link>
                      </span>
                    );
                  })}
                </div>
                <div className="options">
                  <button
                    className="btn"
                    onClick={() => addGroupToDivision(division.divisionId)}
                  >
                    +
                  </button>
                  <button
                    className="btn"
                    onClick={() => removeGroupFromDivision(division.divisionId)}
                  >
                    -
                  </button>
                  <button
                    className="btn"
                    onClick={() => setSelectedDivisionForPlayoffs(division)}
                    style={{ marginLeft: "0.5rem" }}
                  >
                    Playoffs
                  </button>
                </div>
              </Division>
            );
          })}
        </div>
        {selectedDivisionForPlayoffs && (
          <PlayoffGenerationModal
            division={selectedDivisionForPlayoffs}
            onClose={() => setSelectedDivisionForPlayoffs(null)}
            onGenerate={() => {
              // Optionally reload divisions or show notification
              // loadDivisions(); // If we had access to loadDivisions here easily, or just rely on the modal success
            }}
          />
        )}
      </article>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  .title {
    margin-bottom: 4rem;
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

  .no-divisions {
    text-align: center;
    padding: 2rem;

    h3 {
      margin-bottom: 1.5rem;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;

      p {
        color: var(--clr-primary-5);
      }
    }

    button {
      padding: 0.75rem 2rem;
      font-size: 1.1rem;
    }
  }
`;
const Division = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid var(--clr-grey-1);
  border-radius: 8px;
  padding: 1rem;
  img {
    width: 4rem;
    height: 4rem;
  }
  span {
    margin: 1.5rem;
    display: flex;
    align-items: center;
  }

  .div-name {
    min-width: 10rem;
    width: 10%;
    height: 100%;
  }

  .group-list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    width: 70%;
    height: 100%;
    span {
      margin-top: 0.3rem;
      margin-bottom: 0.3rem;
    }
  }
`;
const AdminActions = styled.div`
  background-color: var(--clr-dark-violet);
  padding: 1rem;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;

  div {
    margin: 1rem;
    text-align: center;
  }
`;
export default AdminDivisions;
