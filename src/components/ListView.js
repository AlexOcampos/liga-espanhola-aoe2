import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { GroupRow, PlayoffView } from "../components";
import { useSeasonDivisionContext } from "../context/season_division_context";
import { GROUP_PHASE_PLAYOFF } from "../utils/constants";

const ListView = ({ divisionId, isAdmin }) => {
  const isAdminParam = isAdmin ? true : false;
  console.log(`isAdmin: ${isAdmin} | isAdminParam: ${isAdminParam}`);
  const [showPlayoffs, setShowPlayoffs] = useState(isAdminParam);

  const {
    seasonGrpInProgress,
    seasonGrpError,
    divisionPlayers,
    divisionId: divId,
    updateDivisionId,
  } = useSeasonDivisionContext();

  useEffect(() => {
    updateDivisionId(divisionId);
    // eslint-disable-next-line
  }, [divisionId]);

  useEffect(() => {
    if (!seasonGrpInProgress && !seasonGrpError && divisionPlayers.details) {
      setShowPlayoffs(
        divisionPlayers.details.current_phase === GROUP_PHASE_PLAYOFF ||
          isAdminParam
      );
    }
  }, [seasonGrpInProgress, seasonGrpError, divisionPlayers, isAdminParam]);

  if (divId === null || seasonGrpInProgress) {
    return <div>Loading...</div>;
  }

  if (seasonGrpError) {
    return <div>Ha ocurrido un error cargando la clasificación</div>;
  }

  console.log(divisionPlayers.details);

  if (showPlayoffs) {
    console.log(`Show playoffs`);
    return <PlayoffView {...divisionPlayers.details} isAdmin={isAdminParam} />;
  }

  const lastPosition = divisionPlayers.length;

  return (
    <Wrapper>
      {divId === 37 || divId === 38 ? (
        <div className="infoBox">
          Debido a que en este grupo el número de jugadores es impares, cada
          jugador descansará 1 jornada.
          <br />
          Esta división al tener menos jugadores que el resto tendrá un playoff
          más largo. En breve os daremos más detalles.
        </div>
      ) : (
        ""
      )}
      <div className="row header">
        <div className="x1">#</div>
        <div className="x3">Jugador</div>
        <div className="x2">Puntos</div>
        <div className="x2">
          Series
          <br />
          V-D
        </div>
        <div className="x2">
          Mapas
          <br />
          V-D
        </div>
        <div className="x3 matches-history">Partidas</div>
      </div>
      <hr />
      {divisionPlayers.map((player) => {
        //console.log("Player:");
        //console.log(player);
        return (
          <GroupRow
            key={`GroupRow-${player.registration_id}-${player.position}`}
            {...player}
            lastPosition={lastPosition}
          />
        );
      })}
    </Wrapper>
  );
};

const Wrapper = styled.div`
  width: 100%;

  .infoBox {
    background-color: var(--clr-primary);
    padding: 2rem;
    margin-bottom: 2rem;

    a {
      color: var(--clr-black);
      font-weight: bold;
    }
  }
  .row {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 3rem;
  }

  hr {
    border-color: var(--clr-grey-10);
  }
  .x1 {
    width: 2rem;
    margin: 1rem;
    display: flex;
    justify-content: center;
  }

  .x2 {
    width: 6rem;
    margin: 1rem;
    display: flex;
    justify-content: center;
  }

  .x3 {
    width: 28rem;
    margin: 1rem;
  }

  .x4 {
    width: 56rem;
    margin: 1rem;
  }

  .header {
    font-weight: bold;
  }

  @media (max-width: 600px) {
    .matches-history {
      display: none;
    }

    .x1 {
      width: 2rem;
      margin: 0.5rem;
      display: flex;
      justify-content: center;
    }

    .x2 {
      width: 6rem;
      margin: 0.5rem;
      display: flex;
      justify-content: center;
    }

    .x3 {
      width: 28rem;
      margin: 0.5rem;
    }

    .x4 {
      width: 56rem;
      margin: 0.5rem;
    }
    .position {
      height: 100%;
      width: 0.5rem;
    }
  }
`;

export default ListView;
