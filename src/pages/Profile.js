import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavContext } from "../context/nav_context";
import { useParams } from "react-router-dom";
import {
  clans,
  update_player_url,
  match_list,
  current_season,
} from "../utils/constants";
import { FaPen, FaSave } from "react-icons/fa";
import axios from "axios";
import { MatchSummary, Flag } from "../components";

const Profile = () => {
  const { user, accessToken, refreshUser } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);
  const [clanImage, setClanImage] = useState("");
  const [clanId, setClanId] = useState(-1);
  const [clanName, setClanName] = useState("");
  const { playerId } = useParams();
  const [editUsername, setEditUsername] = useState(false);
  const [username, setUsername] = useState("");
  const [showSaveUsername, setShowSaveUsername] = useState(false);
  const [showClanSelector, setShowClanSelector] = useState(false);
  const [selectedClanId, setSelectedClanId] = useState(-1);
  const [matchesInProgress, setMatchesInProgress] = useState(false);
  const [matchesError, setMatchesError] = useState(false);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    if (playerId) {
      console.log(`Getting player details for ${playerId}`);
      // TODO: get player details
      // TODO: control user only can modify his own data
    } else if (user) {
      let userDetails = user;

      if (typeof userDetails === "string") {
        userDetails = JSON.parse(user);
      }
      setUserInfo(userDetails);
    }
  }, [user, playerId]);

  useEffect(() => {
    const loadMatches = async () => {
      const url = match_list;

      try {
        setMatchesInProgress(true);
        setMatchesError(false);
        const response = await axios.get(`${url}?playerId=${userInfo.userId}`);
        if (response.status === 200) {
          const matches_list = response.data.sort((a, b) =>
            a.leagueDay > b.leagueDay ? 1 : -1
          );
          setMatches(matches_list);
          setMatchesInProgress(false);
          setMatchesError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setMatchesInProgress(false);
          setMatchesError(true);
          return false;
        }
      } catch (error) {
        setMatchesInProgress(false);
        setMatchesError(true);
        return false;
      }
    };
    var clan_identifier = userInfo && userInfo.clanId ? userInfo.clanId : -1;
    const { id, name, image } = clans.filter(
      (clan) => clan.id === clan_identifier
    )[0];
    setClanImage(image);
    setClanName(name);
    setClanId(id);
    setSelectedClanId(id);
    setUsername(userInfo && userInfo.username ? userInfo.username : "");

    loadMatches();
  }, [userInfo]);

  const handleUsernameChange = (event) => {
    var newUsername = event.target.value;
    console.log(newUsername);
    setUsername(newUsername);
    if (newUsername.length > 0) {
      setShowSaveUsername(true);
    } else {
      setShowSaveUsername(false);
    }
  };

  const saveUsername = async () => {
    var access_token = accessToken || localStorage.getItem("access_token");
    if (!access_token) {
      console.error(`saveUsername -> it's necessary be loged`);
      return false;
    }
    const config = {
      headers: { Authorization: `Bearer ${access_token}` },
    };
    var data = { ...userInfo, username: username };
    const response = await axios.put(update_player_url, data, config);

    if (response.status === 201) {
      await refreshUser();
    }

    setEditUsername(false);
  };

  const saveClan = async () => {
    console.log(
      `saveClan :: close clan selector. Selected clanId: ${selectedClanId}`
    ); // DEBUG
    const { id, name, image } = clans.filter(
      (clan) => clan.id === selectedClanId
    )[0];

    console.log(
      `saveClan :: Selected clan: id=${id} | name=${name} | image=${image}`
    ); // DEBUG
    setClanImage(image);
    setClanName(name);
    setClanId(id);

    var access_token = accessToken || localStorage.getItem("access_token");
    if (!access_token) {
      console.error(`saveClan :: saveUsername -> it's necessary be loged`);
      return false;
    }
    const config = {
      headers: { Authorization: `Bearer ${access_token}` },
    };
    var data = { ...userInfo, clanId: selectedClanId };

    console.log(
      `saveClan :: Updating clan: ${JSON.stringify(
        data
      )} -> url:${update_player_url}`
    );
    const response = await axios.put(update_player_url, data, config);

    if (response.status === 201) {
      console.log(
        `saveClan :: Call to PUT /user return 201 status: ${JSON.stringify(
          response.data
        )}`
      );
      await refreshUser();
    } else {
      console.log(
        `saveClan :: Call to PUT /user return wrong status: ${
          response.status
        } -> ${JSON.stringify(response.data)}`
      );
    }

    setShowClanSelector(false);
  };

  if (showClanSelector) {
    return (
      <Wrapper>
        <ClanSelector>
          <h2>Selecciona un clan</h2>
          <div className="row-clan-selector">
            {clans.map((clan) => {
              return (
                <div
                  className={`clan-icon ${
                    clan.id === selectedClanId ? "clan-selected" : ""
                  }`}
                  key={`clan-icon-${clan.id}-${clanId}`}
                  onClick={() => setSelectedClanId(clan.id)}
                >
                  <img
                    src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${clan.image}`}
                    alt={clan.name}
                  />
                  <span>{clan.name}</span>
                </div>
              );
            })}
          </div>
          <button className="btn" onClick={saveClan}>
            Guardar cambios
          </button>
        </ClanSelector>
      </Wrapper>
    );
  }

  if (!userInfo) {
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <Column1>
        <div className="row-fixed">
          <div className="avatar">
            <img src={userInfo.discordAvatarURL} alt={username} />
          </div>
          <div className="username">
            {!editUsername ? (
              <h4>{username}</h4>
            ) : (
              <div>
                <input
                  className="input-text-field"
                  type="text"
                  placeholder="username"
                  value={username}
                  name="username"
                  onChange={handleUsernameChange}
                />
                <div className={`save ${!showSaveUsername ? "hide" : "show"}`}>
                  <FaSave onClick={() => saveUsername()} />
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="row-edition">
          <div
            className="row-edition-option"
            onClick={() => setEditUsername(true)}
          >
            <div className="edit-icon">
              <FaPen />
            </div>
            Editar nombre de usuario
          </div>
          <div
            className="row-edition-option"
            onClick={() => setShowClanSelector(true)}
          >
            <div className="edit-icon">
              <FaPen />
            </div>
            Editar clan
          </div>
        </div>
        <div className="row">
          <div className="info-user-field">
            <img
              className="rss-icon"
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_color.jpg"
              alt="discord"
            />{" "}
            <span>{userInfo.discordUsername}</span>
          </div>
          <div className="info-user-field">
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
              alt="AoE2 Net"
            />
            <a
              href={`https://aoe2.net/#aoe2de-profile-${userInfo.aoe2ProfileId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              AoE2.net
            </a>
          </div>
          <div className="info-user-field">
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2insights.webp"
              alt="AoE2 Net"
            />
            <a
              href={`https://www.aoe2insights.com/user/${userInfo.aoe2ProfileId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              AoE2insights
            </a>
          </div>
          <div className="info-user-field">
            <img
              src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${clanImage}`}
              alt={clanName}
            />
            <span>{clanName}</span>
          </div>
        </div>

        <div className="flag">
          <h4>Estandarte</h4>
          <Flag
            playerName={userInfo.username}
            playerImg={userInfo.discordAvatarURL}
            playerClan=""
            haloColor="#6bb621"
            flagColor="#e4ec8b"
            playerDiscord={userInfo.discordUsername}
            playerAoe2netPrincipal={userInfo.aoe2ProfileId}
          />
        </div>
      </Column1>
      <Column2>
        <div className={`notifications ${userInfo.status.toLowerCase()}`}>
          {userInfo.status === "NEW_USER"
            ? "Tu inscripción está pendiente de ser revisada. Paciencia, en breve será revisada por los Organizadores"
            : ""}
          {userInfo.status === "REV_IN_PROGRESS"
            ? "Tu inscripción está siendo revisada en estos momentos por los Organizadores. Paciencia, en breve actualizaremos la decisión."
            : ""}
          {userInfo.status === "APPROBED"
            ? "ENHORABUENA!! Tu inscripción ha sido aceptada. Empieza a entrenar porque la liga comienza el 18/Enero!!!!!"
            : ""}
          {userInfo.status === "REJECTED"
            ? "Lo sentimos pero tu inscripción ha sido rechazada. En caso de duda, ponte en contacto con los administradores."
            : ""}
        </div>
        <div className="row-statistics">
          <h4>TEMPORADA {current_season}</h4>
          {matchesInProgress ? (
            <div className="loading">
              <div className="lds-dual-ring"></div>
            </div>
          ) : (
            ""
          )}
          {matchesError ? (
            <p>Ha ocurrido un error cargando el listado de partidos</p>
          ) : (
            ""
          )}
          <MatchesList>
            <h5>Playoffs</h5>
            <div className="list">
              {matches.filter((match) => match.phase === "PLAYOFF").length < 1
                ? "No hay partidas de playoff"
                : ""}
              {matches
                .filter((match) => match.phase === "PLAYOFF")
                .sort((a, b) => (a.leagueDay > b.leagueDay ? 1 : -1))
                .map((match) => {
                  return (
                    <div
                      className="match"
                      key={`${userInfo.userId}-matches-${match.matchId}`}
                    >
                      <span>{`Jornada ${match.leagueDay}`}</span>
                      <MatchSummary {...match} />
                    </div>
                  );
                })}
            </div>
          </MatchesList>
          <MatchesList>
            <h5>Liga</h5>
            <div className="list">
              {matches.filter((match) => match.phase === "REGULAR_LEAGUE")
                .length < 1
                ? "No hay partidas de liga"
                : ""}
              {matches
                .filter((match) => match.phase === "REGULAR_LEAGUE")
                .sort((a, b) => (a.leagueDay > b.leagueDay ? 1 : -1))
                .map((match) => {
                  return (
                    <div
                      className="match"
                      key={`${userInfo.userId}-matches-${match.matchId}`}
                    >
                      <span>{`Jornada ${match.leagueDay}`}</span>
                      <MatchSummary {...match} />
                    </div>
                  );
                })}
            </div>
          </MatchesList>
        </div>
      </Column2>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  @media (max-width: 992px) {
    flex-wrap: wrap;
  }
  display: flex;
  padding: 2rem;
  .row {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .row-fixed {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    div {
      height: 128px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
`;

const Column1 = styled.div`
  @media (max-width: 992px) {
    width: 100vw;
    max-width: 100vw;
  }
  width: 40vw;
  max-width: 40vw;
  display: flex;
  flex-direction: column;

  .flag {
    width: 25vw;
  }

  .row {
    flex-wrap: wrap;
    margin-bottom: 2rem;
  }

  .avatar {
    height: 128px;
    width: 128px;
    img {
      border-radius: 50%;
    }
  }

  .username {
    margin-left: 1rem;
    width: 100%;
    display: flex;
    flex-direction: column;
  }

  .row-edition {
    display: flex;
    flex-direction: column;
    font-size: 0.8rem;

    margin-bottom: 2rem;
  }
  .row-edition-option {
    display: flex;
    cursor: pointer;
    :hover {
      color: var(--clr-red-light);
    }
  }

  .edit-icon {
    margin-right: 0.5rem;
  }

  .save {
    cursor: pointer;
    margin-left: 0.5rem;
  }
  .hide {
    display: none !important;
  }

  .info-user-field {
    width: 12rem;
    display: flex;
    align-items: center;
    margin: 1rem;
    img {
      width: 2rem;
    }
    a,
    span {
      margin-left: 0.3rem;
    }
  }
`;

const Column2 = styled.div`
  @media (max-width: 992px) {
    width: 100vw;
    max-width: 100vw;
  }
  width: 55vw;
  max-width: 55vw;

  .notifications {
    padding: 0.4rem;
    margin-bottom: 2rem;
    font-size: 0.8rem;
  }

  .new_user {
    background-color: var(--clr-red-light);
  }

  .rev_in_progress {
    background-color: var(--clr-orange-dark);
  }

  .approbed {
    background-color: var(--clr-green-dark);
  }

  .rejected {
    background-color: var(--clr-primary-light-4);
  }

  .row-statistics {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
  }
`;

const ClanSelector = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .row-clan-selector {
    margin-top: 2rem;
    margin-bottom: 2rem;
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
  }
  .clan-icon {
    cursor: pointer;
    width: 6rem;
    padding: 0.2rem;
    margin: 0.2rem;
    border: 1px solid #fff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    span {
      margin: 0.5rem;
      height: 3rem;
      font-size: small;
    }
    img {
      max-width: 5.5rem;
      max-height: 5.5rem;
    }
  }
  .clan-icon:hover {
    background-color: var(--clr-primary-dark-1);
  }
  .clan-selected {
    background-color: var(--clr-primary-light-4);
  }
`;

const MatchesList = styled.div`
  h5 {
    margin-top: 2rem;
  }
  .list {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
`;

export default Profile;
