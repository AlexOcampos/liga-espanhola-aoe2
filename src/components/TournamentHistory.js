import React, { useState } from "react";
import styled from "styled-components";

import {
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
  BANNED,
} from "../utils/constants";

const TournamentHistory = ({ tournamentHistory, tournaments }) => {
  return (
    <Wrapper>
      {tournamentHistory
        ? tournaments
            .slice() // Hacer una copia del array para evitar mutaciones
            .sort((a, b) => {
              // Extraer los números de los nombres de torneo (ej: "T4" -> 4)
              const numA = parseInt(a.name.match(/\d+/)[0]);
              const numB = parseInt(b.name.match(/\d+/)[0]);
              return numA - numB; // Ordenar numéricamente
            })
            .map((tournament) => {
              const tournamentInfo = tournamentHistory.find(
                (t) => t.tournamentId === tournament.tournamentId
              );

              let backgroundColor = "gray";
              let tooltip = "No ha participado en el torneo";

              if (tournamentInfo) {
                switch (tournamentInfo.status) {
                  case APPROBED:
                    backgroundColor = "var(--clr-green-dark)";
                    tooltip = "Participó en el torneo";
                    break;
                  case REJECTED:
                    backgroundColor = "var(--clr-primary-dark-2)";
                    tooltip = `Su inscripción en el torneo fue rechazada. #${tournamentInfo.comments}#`;
                    break;
                  case BANNED:
                    backgroundColor = "var(--clr-violet)";
                    tooltip = `Fue expulsado del torneo. #${tournamentInfo.comments}#`;
                    break;
                  case REV_IN_PROGRESS:
                    backgroundColor = "var(--clr-orange-dark)";
                    tooltip = `Inscripción en revisión`;
                    break;
                  case PENDING:
                    backgroundColor = "var(--clr-red-light)";
                    tooltip = `Pendiente revisar inscripción`;
                    break;
                  default:
                    break;
                }
              }

              return (
                <TournamentItem
                  key={tournament.tournamentId}
                  style={{
                    backgroundColor,
                  }}
                  title={tooltip}
                >
                  {tournament
                    ? tournament.name.replace("Temporada", "T")
                    : "Torneo Desconocido"}
                </TournamentItem>
              );
            })
        : ""}
    </Wrapper>
  );
};

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
`;

const TournamentItem = styled.div`
  background-color: gray;
  border-radius: 12px;
  padding: 0.5rem 1rem;
  margin: 5px;
  display: inline-block;
  cursor: help;
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease, opacity 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }
`;

export default TournamentHistory;
