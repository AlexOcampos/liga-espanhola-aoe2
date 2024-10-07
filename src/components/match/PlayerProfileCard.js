// PlayerProfileCard.jsx

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  api_v3_get_matches_by_player_and_tournament,
  randomAvatar,
  MATCH_STATUS_HIDDEN,
  MATCH_STATUS_NOT_STARTED,
  MATCH_STATUS_PENDING_DATE,
  MATCH_STATUS_FINISHED,
  MATCH_STATUS_REVIEWED,
  api_v3_list_of_clans,
} from "../../utils/constants";
import { Loading, ImageWithFallback } from "../../components";

// Custom hook para obtener los partidos del jugador
const useMatches = (playerId, tournamentId) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadMatches = async () => {
      setLoading(true);
      try {
        const url = api_v3_get_matches_by_player_and_tournament(
          playerId,
          tournamentId
        );
        const response = await axios.get(url);
        if (response.status === 200) {
          setMatches(response.data);
          setError(false);
        } else {
          console.error(
            `Error fetching matches: ${response.status}`,
            response.data
          );
          setError(true);
        }
      } catch (error) {
        console.error("Error fetching matches:", error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (playerId && tournamentId) {
      loadMatches();
    }
  }, [playerId, tournamentId]);

  return { matches, loading, error };
};

// Custom hook para obtener la información del clan
const useClanInfo = (player) => {
  const [clanInfo, setClanInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadClanInfo = async () => {
      setLoading(true);
      try {
        const response = await axios.get(api_v3_list_of_clans());
        if (response.status === 200) {
          const clansList = response.data;
          const playerClan = clansList.find(
            (clan) => clan.clanId === player.clanId
          );
          setClanInfo(playerClan);
          setError(false);
        } else {
          console.error(
            `Error fetching clans: ${response.status}`,
            response.data
          );
          setError(true);
        }
      } catch (error) {
        console.error("Error fetching clans:", error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (player) {
      loadClanInfo();
    }
  }, [player]);

  return { clanInfo, loading, error };
};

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
    <Wrapper>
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

const PlayerInfo = ({ player, clanInfo, loadingClan }) => (
  <PlayerInfoContainer>
    <PlayerIcon>
      <ImageWithFallback
        key={`imagefallback-${player.playerId}`}
        src={player.discordAvatarURL || randomAvatar()}
        alt={player.username}
        fallbackSrc={randomAvatar()}
      />
    </PlayerIcon>
    <PlayerDetails>
      <Link to={`/player/${player.playerId}`}>
        <span className="username">{player.username}</span>
      </Link>
      <span className="discord-username">{player.discordUsername}</span>
    </PlayerDetails>
    {clanInfo && (
      <ClanIcon>
        {loadingClan ? (
          <Loading />
        ) : (
          <img
            key={`clanimage-${player.playerId}`}
            src={clanInfo.image}
            alt={clanInfo.name}
            title={clanInfo.name}
          />
        )}
      </ClanIcon>
    )}
  </PlayerInfoContainer>
);

const MatchHistory = ({ matches, loading, error, playerId }) => (
  <MatchHistoryWrapper>
    {loading && <Loading />}
    {error && <p>Error cargando el histórico de partidos</p>}
    {!loading && !error && matches && (
      <div className="match-history">
        {matches.map((match) => {
          const win =
            (match.playerAid === playerId &&
              (match.playerAresult > match.playerBresult ||
                match.playerAaw === "AW")) ||
            (match.playerBid === playerId &&
              (match.playerBresult > match.playerAresult ||
                match.playerBaw === "AW"))
              ? "win"
              : "";
          const defeat =
            (match.playerAid === playerId &&
              (match.playerAresult < match.playerBresult ||
                match.playerBaw === "AW")) ||
            (match.playerBid === playerId &&
              (match.playerBresult < match.playerAresult ||
                match.playerAaw === "AW"))
              ? "defeat"
              : "";
          const hidden = match.status === MATCH_STATUS_HIDDEN ? "hidden" : "";
          const result =
            playerId === match.playerAid
              ? match.playerAresult
              : match.playerBresult;
          const bye =
            match.playerAusername === "DESCANSA" ||
            match.playerBusername === "DESCANSA";
          return (
            <div
              key={`match-history-${match.matchId}`}
              className={`match-history-item ${win} ${defeat} ${hidden}`}
            >
              {!bye && match.status === MATCH_STATUS_HIDDEN ? "?" : ""}
              {!bye && match.status === MATCH_STATUS_PENDING_DATE ? "?" : ""}
              {!bye && match.status === MATCH_STATUS_NOT_STARTED ? "?" : ""}
              {!bye &&
              [MATCH_STATUS_FINISHED, MATCH_STATUS_REVIEWED].includes(
                match.status
              )
                ? result
                : ""}
              {bye ? "-" : ""}
            </div>
          );
        })}
      </div>
    )}
  </MatchHistoryWrapper>
);

const Aoe2Links = ({ player }) => (
  <Aoe2LinksWrapper>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
        alt=""
      />
      <a
        href={`https://aoe2.net/#aoe2de-profile-${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        AoE2.net
      </a>
    </div>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2insights.webp"
        alt=""
      />
      <a
        href={`https://www.aoe2insights.com/user/${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        aoe2insights
      </a>
    </div>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2_gg.svg"
        alt=""
      />
      <a
        href={`https://aoe2.gg/profile/${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        aoe2.gg
      </a>
    </div>
    <div className="info-user">
      <img
        src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/smurf.svg"
        alt=""
      />
      <a
        href={`https://smurf.new-chapter.eu/check_player?player_id=${player.aoe2ProfileId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        smurfdatabase
      </a>
    </div>
  </Aoe2LinksWrapper>
);

// Estilos con styled-components

const Wrapper = styled.section`
  border: 1px solid var(--clr-violet);
  border-radius: 20px;
  padding: 1rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const PlayerInfoContainer = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: left;
  align-items: center;
  width: 100%;
  position: relative;
`;

const PlayerDetails = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 60%;

  .username {
    margin-left: 1rem;
    font-size: 1.2rem;
    font-weight: bold;
  }

  .discord-username {
    margin-left: 1rem;
    font-style: italic;
    font-size: 0.8rem;
    color: var(--clr-grey-5);
  }
`;

const MatchHistoryWrapper = styled.div`
  .match-history {
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;

    .match-history-item {
      background-color: var(--clr-grey-5);
      width: 2rem;
      height: 2rem;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 8px;
      margin: 0.2rem;
    }
    .hidden {
      background-color: var(--clr-black);
      border: 1px solid var(--clr-grey-a);
    }
    .win {
      background-color: var(--clr-green-dark);
    }
    .defeat {
      background-color: var(--clr-red-dark);
    }
  }
`;

const LoadingWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px; /* Altura fija para mantener el espacio mientras carga */
`;

const Aoe2LinksWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;

  .info-user {
    display: flex;
    align-items: center;
    margin: 1rem;
    font-size: 10px;

    img {
      width: 1.2rem;
    }
    a {
      margin-left: 0.3rem;
    }
  }
`;

const PlayerIcon = styled.div`
  position: relative;
  border-radius: 50%;
  border: 1px solid var(--clr-violet);
  padding: 0.6rem;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--clr-black);

  img {
    border-radius: 50%;
    width: 6rem;
    height: 6rem;
  }

  @media (max-width: 400px) {
    img {
      width: 4rem;
      height: 4rem;
    }
  }
`;

const ClanIcon = styled.div`
  background-color: var(--clr-primary-light-2);
  border-radius: 50%;
  width: 5rem;
  height: 5rem;
  display: flex;
  justify-content: center;
  align-items: center;

  img {
    width: 4rem;
    height: 4rem;
    border-radius: 50%;
  }
`;

export default PlayerProfileCard;
