import React from "react";
import styled from "styled-components";
import { Loading } from "../../../components";
import useMatches from "../hooks/useMatches";
import useClanInfo from "../hooks/useClanInfo";
import PlayerInfo from "./PlayerInfo";
import MatchHistory from "./MatchHistory";
import Aoe2Links from "./Aoe2Links";

const PlayerProfileCard = ({
  playerId,
  tournamentId,
  player,
  loadingPlayer,
  errorPlayer,
}) => {
  const {
    matches,
    loading: loadingMatches,
    error: errorMatches,
  } = useMatches(playerId, tournamentId);
  const {
    clanInfo,
    loading: loadingClan,
    error: errorClan,
  } = useClanInfo(player);

  if (loadingPlayer)
    return (
      <LoadingWrapper>
        <Loading />
      </LoadingWrapper>
    );
  if (errorPlayer || !player)
    return <Wrapper>Error cargando la info del jugador</Wrapper>;

  return (
    <Wrapper className="glass-card" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
      <PlayerInfo
        player={player}
        clanInfo={clanInfo}
        loadingClan={loadingClan}
      />
      <MatchHistory
        matches={matches}
        loading={loadingMatches}
        error={errorMatches}
        playerId={playerId}
      />
      <Aoe2Links player={player} />
    </Wrapper>
  );
};

const Wrapper = styled.section`
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const LoadingWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px;
`;

export default PlayerProfileCard;
