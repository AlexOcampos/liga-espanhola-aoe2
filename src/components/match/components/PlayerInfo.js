import React from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { Loading } from "../../../components";
import { randomAvatar } from "../../../utils/constants";
import ImageWithFallback from "./ImageWithFallback";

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

const PlayerInfoContainer = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: left;
  align-items: center;
  width: 100%;
  position: relative;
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

export default PlayerInfo;
