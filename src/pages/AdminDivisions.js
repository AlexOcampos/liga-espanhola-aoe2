import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";
import {
  api_v3_get_tournament_by_id,
  api_v3_update_division_by_id,
} from "../utils/constants";
import { TfiAngleLeft } from "react-icons/tfi";

const AdminDivisions = () => {
  const { tournamentId } = useParams();
  const { user } = useNavContext();

  const [divisionsInProgress, setDivisionsInProgress] = useState(false);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisions, setDivisions] = useState([]);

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
                </div>
              </Division>
            );
          })}
        </div>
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
export default AdminDivisions;
