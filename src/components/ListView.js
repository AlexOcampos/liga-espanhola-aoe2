import React from "react";
import styled from "styled-components";
import { GroupRow } from "../components";

const ListView = ({ classification }) => {
  if (!classification) {
    return <ErrorMsg>Ha ocurrido un error cargando la clasificación</ErrorMsg>;
  }

  const lastPosition = classification.players.length;

  return (
    <Wrapper>
      <HeaderRow>
        <ColPos>#</ColPos>
        <ColPlayer>Jugador</ColPlayer>
        <ColStat>Puntos</ColStat>
        <ColStatSecondary>
          Series<br />V-D
        </ColStatSecondary>
        <ColStatSecondary>
          Mapas<br />V-D
        </ColStatSecondary>
        <ColMatches>Partidas</ColMatches>
        <HeaderSpacer />
      </HeaderRow>
      <Divider />
      {classification.players
        .sort((a, b) => {
          if (a.position === null) return 1;
          if (b.position === null) return -1;
          return a.position - b.position;
        })
        .map((player) => (
          <GroupRow
            key={`GroupRow-${player.playerId}-${player.position}`}
            {...player}
            lastPosition={lastPosition}
          />
        ))}
    </Wrapper>
  );
};

const ErrorMsg = styled.div`
  font-family: var(--v-font-body);
  font-size: 14px;
  color: var(--v-secondary);
  text-align: center;
  padding: 2rem;
`;

const Wrapper = styled.div`
  width: 100%;
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.25rem;

  @media (max-width: 800px) {
    padding: 0.75rem;
  }
`;

const Divider = styled.div`
  height: 1px;
  background: rgba(255, 255, 255, 0.06);
  margin-bottom: 0.5rem;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  padding: 0 0.5rem 0.75rem;
  gap: 0.5rem;

  @media (max-width: 800px) {
    padding: 0 0 0.75rem;
    gap: 0.35rem;
  }
`;

const ColPos = styled.div`
  width: 2.5rem;
  flex-shrink: 0;
  text-align: center;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-mint);
`;

const ColPlayer = styled.div`
  flex: 1;
  min-width: 0;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-mint);
`;

const ColStat = styled.div`
  width: 5rem;
  flex-shrink: 0;
  text-align: center;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-mint);
  line-height: 1.3;
`;

const ColStatSecondary = styled(ColStat)`
  @media (max-width: 800px) {
    display: none;
  }
`;

const ColMatches = styled.div`
  width: 14rem;
  flex-shrink: 0;
  text-align: center;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-mint);

  @media (max-width: 800px) {
    display: none;
  }
`;

const HeaderSpacer = styled.div`
  width: 1.5rem;
  flex-shrink: 0;
`;

export default ListView;
