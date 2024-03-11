import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavContext } from "../context/nav_context";
import { useParams } from "react-router-dom";
import {
  api_v3_user_detail_update,
  api_v3_list_of_clans,
  api_v3_get_matches_by_player_and_tournament,
  current_tournament,
  api_v3_list_of_players_by_playerIds,
} from "../utils/constants";
import { FaPen, FaSave } from "react-icons/fa";
import axios from "axios";
import { Loading, MatchSummary, PlayerProfileCard } from "../components";

const Profile = () => {
  const { playerId } = useParams();
  const { user, accessToken, refreshUser } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);
  const [clans, setClans] = useState([]);
  const [clansInProgress, setClansInProgress] = useState(false);
  const [clansError, setClansError] = useState(false);

  const [clanImage, setClanImage] = useState("");
  const [clanId, setClanId] = useState(-1);
  const [clanName, setClanName] = useState("");
  const [editUsername, setEditUsername] = useState(false);
  const [username, setUsername] = useState("");
  const [showSaveUsername, setShowSaveUsername] = useState(false);
  const [showClanSelector, setShowClanSelector] = useState(false);
  const [selectedClanId, setSelectedClanId] = useState(-1);
  const [matchesInProgress, setMatchesInProgress] = useState(false);
  const [matchesError, setMatchesError] = useState(false);
  const [matches, setMatches] = useState([]);

  const [loadPlayerInProgress, setLoadPlayerInProgress] = useState(false);
  const [loadPlayerError, setLoadPlayerError] = useState(false);
  const [isPublicProfile, setIsPublicProfile] = useState(false);

  useEffect(() => {
    const fetchPlayer = async (playerId) => {
      setLoadPlayerInProgress(true);
      try {
        const response = await axios.get(
          api_v3_list_of_players_by_playerIds(playerId)
        );
        if (response.status === 200 && response.data.length > 0) {
          setUserInfo(response.data[0]);
          setLoadPlayerInProgress(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setLoadPlayerInProgress(false);
          setLoadPlayerError(true);
          return false;
        }
      } catch (error) {
        console.error("Error fetching player:", error);
        setLoadPlayerInProgress(false);
        setLoadPlayerError(true);
      }
    };

    // Load players

    if (playerId) {
      console.log(`Getting player details for ${playerId}`);
      fetchPlayer(playerId);
      setIsPublicProfile(true);
    } else if (user) {
      let userDetails = user;

      if (typeof userDetails === "string") {
        userDetails = JSON.parse(user);
      }
      setUserInfo(userDetails);
    }
  }, [user, playerId]);

  const loadMatches = async () => {
    if (userInfo) {
      const url = api_v3_get_matches_by_player_and_tournament(
        userInfo.playerId,
        current_tournament,
        false
      );
      try {
        setMatchesInProgress(true);
        setMatchesError(false);
        const response = await axios.get(url);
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
    }
  };

  const loadClans = async () => {
    if (userInfo) {
      try {
        setClansInProgress(true);
        setClansError(false);
        const response = await axios.get(api_v3_list_of_clans());
        if (response.status === 200) {
          const clans_list = response.data.sort((a, b) =>
            a.name > b.name ? 1 : -1
          );
          setClans(clans_list);
          setClansInProgress(false);
          setClansError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setClansInProgress(false);
          setClansError(true);
          return false;
        }
      } catch (error) {
        setClansInProgress(false);
        setClansError(true);
        return false;
      }
    }
  };

  useEffect(() => {
    setUsername(userInfo && userInfo.username ? userInfo.username : "");

    loadMatches();
    loadClans();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInfo]);

  useEffect(() => {
    if (clans && clans.length > 0) {
      var clan_identifier = userInfo && userInfo.clanId ? userInfo.clanId : -1;
      var clan_filtered = clans.filter(
        (clan) => clan.clanId === clan_identifier
      );
      console.log(`1clan_filtered: ${JSON.stringify(clan_filtered)}`);
      if (!clan_filtered || clan_filtered.length === 0) {
        clan_filtered = clans.filter((clan) => clan.name === "<No tengo clan>");
      }
      console.log(`2clan_filtered: ${JSON.stringify(clan_filtered)}`);

      const { clanId, name, image } = clan_filtered[0];
      setClanImage(image);
      setClanName(name);
      setClanId(clanId);
      setSelectedClanId(clanId);
      setUsername(userInfo && userInfo.username ? userInfo.username : "");
    }
  }, [userInfo, clans]);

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
    const response = await axios.post(
      api_v3_user_detail_update(),
      data,
      config
    );

    if (response.status === 201) {
      await refreshUser();
    }

    setEditUsername(false);
  };

  const saveClan = async () => {
    console.log(
      `saveClan :: close clan selector. Selected clanId: ${selectedClanId}`
    ); // DEBUG
    const { clanId, name, image } = clans.filter(
      (clan) => clan.clanId === selectedClanId
    )[0];

    console.log(
      `saveClan :: Selected clan: id=${clanId} | name=${name} | image=${image}`
    ); // DEBUG
    setClanImage(image);
    setClanName(name);
    setClanId(clanId);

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
      )} -> url:${api_v3_user_detail_update()}`
    );
    const response = await axios.post(
      api_v3_user_detail_update(),
      data,
      config
    );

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
    if (clansInProgress) {
      return (
        <Wrapper>
          <ClanSelector>
            <div className="loading">
              <div className="lds-dual-ring"></div>
            </div>
          </ClanSelector>
        </Wrapper>
      );
    }

    if (clansError) {
      return (
        <Wrapper>
          <ClanSelector>
            <h2>Error al cargar los clanes</h2>
            <p>
              Por favor, intenta más tarde o contacta con nosotros para
              solucionarlo.
            </p>
          </ClanSelector>
        </Wrapper>
      );
    }

    return (
      <Wrapper>
        <ClanSelector>
          <h2>Selecciona un clan</h2>
          <div className="row-clan-selector">
            {clans.map((clan) => {
              return (
                <div
                  className={`clan-icon ${
                    clan.clanId === selectedClanId ? "clan-selected" : ""
                  }`}
                  key={`clan-icon-${clan.clanId}-${clanId}`}
                  onClick={() => setSelectedClanId(clan.clanId)}
                >
                  <img src={clan.image} alt={clan.name} />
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

  if (loadPlayerInProgress) {
    return <Loading />;
  }

  if (!userInfo && !isPublicProfile) {
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  if (!userInfo || loadPlayerError) {
    return (
      <Wrapper className="page section section-center">
        Ha ocurrido un error cargando los datos del usuario.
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
        {!isPublicProfile && (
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
        )}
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
            <img src={clanImage} alt={clanName} />
            <span>{clanName}</span>
          </div>
        </div>

        <div className="flag">
          <h4>Perfil público</h4>
          {userInfo ? (
            <PlayerProfileCard
              playerId={userInfo.playerId}
              tournamentId={current_tournament}
              player={userInfo}
              loadingPlayer={false}
              errorPlayer={false}
            />
          ) : (
            ""
          )}
        </div>
      </Column1>
      <Column2>
        <div className="row-statistics">
          <h4>TEMPORADA 8</h4>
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
    //width: 25vw;
    margin: 2rem;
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
