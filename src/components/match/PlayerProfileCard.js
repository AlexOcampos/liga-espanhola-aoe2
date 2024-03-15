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

const PlayerProfileCard = ({
  playerId,
  tournamentId,
  player,
  loadingPlayer,
  errorPlayer,
}) => {
  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [errorMatches, setErrorMatches] = useState(false);

  const [clansInProgress, setClansInProgress] = useState(false);
  const [clansError, setClansError] = useState(false);
  const [clanInfo, setClanInfo] = useState(null);

  useEffect(() => {
    const loadMatches = async () => {
      const url = api_v3_get_matches_by_player_and_tournament(
        playerId,
        tournamentId
      );
      try {
        setLoadingMatches(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          setMatches(response.data);
          setLoadingMatches(false);
          setErrorMatches(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setLoadingMatches(false);
          setErrorMatches(true);
          return false;
        }
      } catch (error) {
        setLoadingMatches(false);
        setErrorMatches(true);
        return false;
      }
    };

    const loadClans = async () => {
      if (player) {
        try {
          setClansInProgress(true);
          setClansError(false);
          const response = await axios.get(api_v3_list_of_clans());
          if (response.status === 200) {
            const clans_list = response.data;
            const clan_of_player = clans_list.filter(
              (clan) => clan.clanId === player.clanId
            )[0];
            setClanInfo(clan_of_player);
            setClansInProgress(false);
            setClansError(false);
            return true;
          } else {
            console.log(`(${response.status}) response: ${response.data}`);
            setClanInfo(null);
            setClansInProgress(false);
            setClansError(true);
            return false;
          }
        } catch (error) {
          setClansInProgress(false);
          setClansError(true);
          setClanInfo(null);
          return false;
        }
      }
    };

    loadMatches();
    loadClans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerId, tournamentId]);

  if (loadingPlayer) {
    return (
      <Wrapper>
        <Loading />
      </Wrapper>
    );
  }

  if (errorPlayer || !player) {
    return <Wrapper>Ha ocurrido un error cargando la info del jugador</Wrapper>;
  }

  return (
    <Wrapper>
      <Row>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "left",
            alignItems: "center",
            width: "100%",
            position: "relative",
          }}
        >
          <PlayerIcon>
            <ImageWithFallback
              key={`imagefallback-${player.playerId}`}
              src={player.discordAvatarURL || randomAvatar()}
              alt={player.username}
              fallbackSrc={randomAvatar()}
            />
          </PlayerIcon>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              width: "60%",
            }}
          >
            <Link to={`/player/${player.playerId}`}>
              <span style={{ marginLeft: "1rem" }}>{player.username}</span>
            </Link>
            <span
              style={{
                marginLeft: "1rem",
                fontStyle: "italic",
                display: "flex",
                justifyContent: "left",
                alignItems: "center",
                fontSize: "0.8rem",
              }}
            >
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord.png"
                alt="discord"
                style={{
                  width: "1.2rem",
                  marginLeft: "1rem",
                  marginRight: "0.5rem",
                }}
              />

              {player.discordUsername.replace("#0", "")}
            </span>
          </div>
          {clanInfo && (
            <ClanIcon>
              {clansInProgress ? (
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
        </div>
      </Row>
      <Row>
        {loadingMatches ? <Loading /> : ""}
        {errorMatches ? <p>Error cargando el histórico de partidos</p> : ""}
        {!loadingMatches && !errorMatches ? (
          <div className="match-history">
            {matches.map((match, index) => {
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
              const hidden =
                match.status === MATCH_STATUS_HIDDEN ? "hidden" : "";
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
                  {!bye && match.status === MATCH_STATUS_PENDING_DATE
                    ? "?"
                    : ""}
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
        ) : (
          ""
        )}
      </Row>
      <Row>
        <Aoe2Links>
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
        </Aoe2Links>
      </Row>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  border: 1px solid var(--clr-violet);
  border-radius: 20px;
  padding: 1rem;
  margin-bottom: 2rem;

  .match-history {
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    margin: 1rem;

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

const Row = styled.div`
  border: 1px solid var(--clr-green);
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;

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

const Aoe2Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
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
    width: 4rem; // Ajusta según sea necesario
    height: 4rem; // Ajusta según sea necesario
    border-radius: 50%; // Opcional, si quieres que la imagen del clan sea circular
  }
`;

export default PlayerProfileCard;
