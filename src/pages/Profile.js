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
  frontend_server,
} from "../utils/constants";
import { FaPen, FaSave } from "react-icons/fa";
import axios from "axios";
import {
  Loading,
  MatchSummary,
  PlayerProfileCard,
  InputFieldText,
  TournamentHistory,
} from "../components";
import { TfiClose } from "react-icons/tfi";

const Profile = () => {
  const { playerId } = useParams();
  const { user, accessToken, refreshUser } = useNavContext();

  const [userInfo, setUserInfo] = useState(null);
  const [clans, setClans] = useState([]);
  const [clansInProgress, setClansInProgress] = useState(false);
  const [clansError, setClansError] = useState(false);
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
    setUserInfo(null);
  }, [playerId]);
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
    if (!userInfo && !loadPlayerInProgress) {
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
    }
  }, [user, playerId, userInfo]);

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

  const tournaments = [
    {
      tournamentId: "d896f010-9f12-412d-8c52-6caea6cb81fe",
      image: "",
      name: "Temporada 8",
      link: null,
      type: "LEA",
      status: "registers",
      startDate: "2024-03-05T00:00:00Z",
      endDate: "2024-05-07T00:00:00Z",
      timeCreated: "2024-02-11T15:44:35Z",
      timeUpdated: "2024-02-11T15:44:35Z",
    },
    {
      tournamentId: "2bb01780-2a6f-47d5-80ab-ceafb72b3744",
      image: "",
      name: "Temporada 7",
      link: "/season7",
      type: "LEA",
      status: "finished",
      startDate: "2023-05-30T00:00:00Z",
      endDate: "2023-08-01T00:00:00Z",
      timeCreated: "2024-02-11T15:45:19Z",
      timeUpdated: "2024-02-11T15:45:19Z",
    },
    {
      tournamentId: "81bb4008-9774-4a4b-8579-c7d8f237c16d",
      image: "",
      name: "Temporada 6",
      link: null,
      type: "LEA",
      status: "finished",
      startDate: "2023-01-18T00:00:00Z",
      endDate: "2023-03-22T00:00:00Z",
      timeCreated: "2024-02-11T15:46:02Z",
      timeUpdated: "2024-02-11T15:46:02Z",
    },
    {
      tournamentId: "e1ade38c-eb6b-4742-96cc-362f5b484699",
      image: "",
      name: "Temporada 5",
      link: null,
      type: "LEA",
      status: "finished",
      startDate: "2022-08-31T00:00:00Z",
      endDate: "2022-11-05T00:00:00Z",
      timeCreated: "2024-02-11T15:48:01Z",
      timeUpdated: "2024-02-11T15:48:01Z",
    },
    {
      tournamentId: "d6bbae13-e8f8-4cbc-9f9c-08d78d01fdf9",
      image: "",
      name: "Temporada 4",
      link: null,
      type: "LEA",
      status: "finished",
      startDate: "2022-04-25T00:00:00Z",
      endDate: "2022-06-19T00:00:00Z",
      timeCreated: "2024-03-15T07:58:07Z",
      timeUpdated: "2024-03-15T07:58:07Z",
    },
  ];

  useEffect(() => {
    setUsername(userInfo && userInfo.username ? userInfo.username : "");
    setSelectedClanId(userInfo && userInfo.clanId ? userInfo.clanId : "");

    if (!matchesInProgress && !clansInProgress) {
      loadMatches();
      loadClans();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInfo]);

  useEffect(() => {
    if (clans && clans.length > 0) {
      var clan_identifier = userInfo && userInfo.clanId ? userInfo.clanId : -1;
      var clan_filtered = clans.filter(
        (clan) => clan.clanId === clan_identifier
      );
      if (!clan_filtered || clan_filtered.length === 0) {
        clan_filtered = clans.filter((clan) => clan.name === "<No tengo clan>");
      }

      const { clanId, name, image } = clan_filtered[0];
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

  const handleLogoutClick = () => {
    localStorage.clear();

    window.location.href = frontend_server;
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
    setSelectedClanId(clanId);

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
      {editUsername && (
        <UsernameForm>
          <div className="selector-container">
            <div className="close-icon" onClick={() => setEditUsername(false)}>
              <TfiClose />
            </div>
            <h3>Edita tu usuario</h3>
            <div style={{ display: "flex", alignItems: "center" }}>
              <InputFieldText
                title="Usuario"
                id="username"
                name="username"
                value={username}
                onChange={handleUsernameChange}
              />
              <div
                className={`save ${!showSaveUsername ? "hide" : "show"}`}
                style={{ cursor: "pointer" }}
              >
                <FaSave onClick={() => saveUsername()} />
              </div>
            </div>
          </div>
        </UsernameForm>
      )}
      {showClanSelector ? (
        <ClanSelector>
          {clansError && (
            <p>
              Error al cargar los clanes. Por favor, intenta más tarde o
              contacta con nosotros para solucionarlo.
            </p>
          )}
          {clansInProgress && <Loading />}
          {!clansError && !clansInProgress && (
            <div className="selector-container">
              <div
                className="close-icon"
                onClick={() => setShowClanSelector(false)}
              >
                <TfiClose />
              </div>
              <h3>Selecciona un clan</h3>
              <div className="clan-list">
                {clans.map((clan) => {
                  return (
                    <div
                      className={`clan-icon ${
                        clan.clanId === selectedClanId ? "clan-selected" : ""
                      }`}
                      key={`clan-icon-${clan.clanId}-${selectedClanId}`}
                      onClick={() => setSelectedClanId(clan.clanId)}
                    >
                      <img src={clan.image} alt={clan.name} />
                      <span>{clan.name}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: "2rem" }}>
                ¿Falta tu clan? Ponte en contacto con los admins para añadirlo
              </div>
              <button className="btn" onClick={saveClan}>
                Guardar cambios
              </button>
            </div>
          )}
        </ClanSelector>
      ) : (
        ""
      )}

      <Column1>
        <div className="flag">
          {userInfo ? (
            <PlayerProfileCard
              key={`playerprofilecard-${playerId}`}
              playerId={userInfo.playerId}
              tournamentId={current_tournament}
              player={{
                ...userInfo,
                username: username,
                clanId: playerId ? userInfo.clanId : selectedClanId,
              }}
              loadingPlayer={false}
              errorPlayer={false}
            />
          ) : (
            ""
          )}
        </div>
        {!isPublicProfile && (
          <div className="edit-your-data">
            <h4>Edita tus datos</h4>
            <div className="row-edition">
              <div className="row-edition-option">
                <div
                  className="edit-icon"
                  onClick={() => setEditUsername(true)}
                >
                  <FaPen />
                </div>
                <span onClick={() => setEditUsername(true)}>
                  Editar nombre de usuario
                </span>
              </div>
              <div className="row-edition-option">
                <div
                  className="edit-icon"
                  onClick={() => setShowClanSelector(true)}
                >
                  <FaPen />
                </div>
                <span onClick={() => setShowClanSelector(true)}>
                  Editar clan
                </span>
              </div>
            </div>

            <button className="btn2" onClick={() => handleLogoutClick()}>
              Cerrar sesión
            </button>
          </div>
        )}
        <div className="history-tournaments">
          <h4>Histórico participaciones LEA</h4>
          <TournamentHistory
            tournamentHistory={userInfo.tournamentHistory}
            tournaments={tournaments}
          />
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

    span {
      cursor: pointer;
    }

    span:hover {
      color: var(--clr-red-light);
    }
  }

  .edit-icon {
    margin-right: 0.5rem;
    cursor: pointer;
  }

  .edit-icon:hover {
    color: var(--clr-red-light);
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

  .edit-your-data {
    margin-left: 2rem;
    margin-right: 2rem;
    margin-top: 1rem;
    margin-bottom: 1rem;
  }
  .history-tournaments {
    margin-left: 2rem;
    margin-right: 2rem;
    margin-top: 1rem;
    margin-bottom: 1rem;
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
  position: fixed; /* Sit on top of the page content */
  /*display: none; /*Hidden by default */
  width: 100%; /* Full width (cover the whole page) */
  height: 100%; /* Full height (cover the whole page) */
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5); /* Black background with opacity */
  z-index: 2; /* Specify a stack order in case you're using a different order for other elements */
  display: flex;
  flex-direction: row;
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
    height: 10rem;
    padding: 0.2rem;
    margin: 0.2rem;
    border: 1px solid var(--clr-grey-e);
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
  .close-icon {
    width: 100%;
    z-index: 10;
    color: var(--clr-black);
    display: flex;
    justify-content: flex-end;
    cursor: pointer;

    *:hover {
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7);
      }

      70% {
        transform: scale(1);
        box-shadow: 0 0 0 10px rgba(0, 0, 0, 0);
      }

      100% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(0, 0, 0, 0);
      }
    }
  }
  .selector-container {
    width: 80%;
    height: 80%;
    background-color: var(--clr-grey-1);
    z-index: 5;
    color: var(--clr-black);
    padding: 2rem;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    overflow: auto;

    .clan-list {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      height: 80%;
    }

    .clan-item {
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 2rem;
      -webkit-filter: grayscale(100%);
      filter: grayscale(100%);

      img {
        width: 10rem;
      }
      span {
        color: var(--clr-black);
      }
    }
    .clan-item:hover {
      -webkit-filter: grayscale(0);
      filter: grayscale(0);
    }
  }
`;

const UsernameForm = styled.div`
  position: fixed; /* Sit on top of the page content */
  /*display: none; /*Hidden by default */
  width: 100%; /* Full width (cover the whole page) */
  height: 100%; /* Full height (cover the whole page) */
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5); /* Black background with opacity */
  z-index: 2; /* Specify a stack order in case you're using a different order for other elements */
  display: flex;
  justify-content: center;
  align-items: center;

  .close-icon {
    width: 100%;
    z-index: 10;
    color: var(--clr-black);
    display: flex;
    justify-content: flex-end;
    cursor: pointer;

    *:hover {
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7);
      }

      70% {
        transform: scale(1);
        box-shadow: 0 0 0 10px rgba(0, 0, 0, 0);
      }

      100% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(0, 0, 0, 0);
      }
    }
  }

  .selector-container {
    width: 80%;
    height: 80%;
    background-color: var(--clr-grey-1);
    z-index: 5;
    color: var(--clr-black);
    padding: 2rem;

    .map-list {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      height: 80%;
    }

    .map-item {
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 2rem;
      -webkit-filter: grayscale(100%);
      filter: grayscale(100%);

      img {
        width: 10rem;
      }
      span {
        color: var(--clr-black);
      }
    }
    .map-item:hover {
      -webkit-filter: grayscale(0);
      filter: grayscale(0);
    }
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
