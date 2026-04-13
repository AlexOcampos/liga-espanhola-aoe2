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
        <div className="page-header">
          <div>
            <h2 className="gradient-text">Admin Divisiones</h2>
            <p style={{ opacity: 0.6, marginTop: "0.3rem" }}>Gestiona las divisiones y grupos del torneo</p>
          </div>
          <Link to="/admin/" className="btn-premium" style={{ display: "flex", alignItems: "center", gap: "0.4rem", textDecoration: "none" }}>
            <TfiAngleLeft />
            Admin Home
          </Link>
        </div>
        <AdminActions className="glass-card">
          <h4 className="gradient-text" style={{ marginBottom: "0.5rem" }}>Publicar jornada</h4>
          {publishLeagueDayBtnInProgress ? <Loading /> : ""}
          {publishLeagueDayBtnError ? (
            <div style={{ background: "rgba(220,50,50,0.2)", border: "1px solid rgba(220,50,50,0.4)", borderRadius: "8px", padding: "0.75rem", marginBottom: "0.5rem" }}>
              Ha ocurrido un error publicando la jornada
            </div>
          ) : (
            ""
          )}
          {publishLeagueDayBtnDone ? (
            <div style={{ background: "rgba(50,200,100,0.2)", border: "1px solid rgba(50,200,100,0.4)", borderRadius: "8px", padding: "0.75rem", marginBottom: "0.5rem" }}>
              Se ha publicado la jornada correctamente
            </div>
          ) : (
            ""
          )}
          <div style={{ margin: 0 }}>
            {!publishLeagueDayBtnInProgress ? (
              <p style={{ opacity: 0.6, fontSize: "0.85rem", marginBottom: "1rem" }}>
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
                    <button
                      className="btn-premium-sm"
                      key={`publishLeagueDay-${key}`}
                      onClick={() => publishLeagueDay(key)}
                    >
                      Jornada {key}
                    </button>
                  );
                })}
              </div>
            ) : (
              ""
            )}
          </div>
        </AdminActions>
        <div className="divisions-list">
          {divisions.map((division) => {
            return (
              <Division key={division.divisionId} className="glass-card">
                <img src={division.image} alt={division.name} />
                <div className="div-name">
                  <span className="gradient-text">{division.name}</span>
                </div>
                <div className="group-list">
                  {division.groups.map((group) => {
                    return (
                      <Link
                        key={`${division.divisionId}-${group.groupId}-${group.name}`}
                        className="group-pill"
                        to={`/admin/tournament/${tournamentId}/division/${division.divisionId}/group/${group.groupId}`}
                      >
                        {group.name}
                      </Link>
                    );
                  })}
                </div>
                <div className="options">
                  <button
                    className="icon-btn"
                    title="Añadir grupo"
                    onClick={() => addGroupToDivision(division.divisionId)}
                  >
                    +
                  </button>
                  <button
                    className="icon-btn"
                    title="Eliminar grupo"
                    onClick={() => removeGroupFromDivision(division.divisionId)}
                  >
                    −
                  </button>
                  <button
                    className="btn-premium-sm"
                    onClick={() => setSelectedDivisionForPlayoffs(division)}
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
  padding: 2rem 3rem;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2.5rem;

    h2 {
      font-size: 2rem;
    }
  }

  .divisions-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .error {
    width: 100%;
    height: 60vh;
    display: flex;
    justify-content: center;
    align-items: center;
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
  gap: 1.5rem;
  padding: 1rem 1.5rem;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateX(4px);
  }

  img {
    width: 3.5rem;
    height: 3.5rem;
    object-fit: contain;
    flex-shrink: 0;
  }

  .div-name {
    min-width: 10rem;
    width: 12%;
    span {
      font-weight: 700;
      font-size: 1rem;
    }
  }

  .group-list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    flex: 1;
  }

  .group-pill {
    padding: 0.3rem 0.9rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: var(--clr-white);
    font-size: 0.85rem;
    text-decoration: none;
    transition: background 0.2s ease, transform 0.2s ease;

    &:hover {
      background: rgba(123, 97, 255, 0.3);
      border-color: var(--clr-violet);
      transform: translateY(-2px);
    }
  }

  .options {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  .icon-btn {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.15);
    background: rgba(255,255,255,0.05);
    color: var(--clr-white);
    cursor: pointer;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s ease, transform 0.2s ease;

    &:hover {
      background: rgba(255,255,255,0.15);
      transform: scale(1.1);
    }
  }
`;
const AdminActions = styled.div`
  padding: 1.5rem;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .buttonsPublishLeagueDay {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .btn-premium-sm {
    padding: 0.4rem 1rem;
    border-radius: 999px;
    background: linear-gradient(135deg, var(--clr-violet) 0%, var(--clr-primary) 100%);
    color: #fff;
    border: none;
    cursor: pointer;
    font-size: 0.82rem;
    font-weight: 600;
    transition: opacity 0.2s ease, transform 0.2s ease;
    box-shadow: 0 4px 12px rgba(123, 97, 255, 0.3);

    &:hover {
      opacity: 0.85;
      transform: translateY(-1px);
    }
  }
`;
export default AdminDivisions;
