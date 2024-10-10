// Profile.jsx

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import styled from "styled-components";
import { useNavContext } from "../context/nav_context";
import { useParams } from "react-router-dom";
import {
  api_v3_user_detail_update,
  api_v3_list_of_clans,
  api_v3_get_matches_by_player_and_tournament,
  api_v3_list_of_tournaments,
  api_v3_list_of_players_by_playerIds,
  current_tournament,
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
  const [matchesByTournament, setMatchesByTournament] = useState({});
  const [isPublicProfile, setIsPublicProfile] = useState(false);

  const [editUsername, setEditUsername] = useState(false);
  const [username, setUsername] = useState("");
  const [showSaveUsername, setShowSaveUsername] = useState(false);

  const [showClanSelector, setShowClanSelector] = useState(false);
  const [selectedClanId, setSelectedClanId] = useState(-1);

  const [loading, setLoading] = useState({
    player: false,
    clans: false,
    tournaments: false,
  });
  const [error, setError] = useState({
    player: false,
    clans: false,
    tournaments: false,
    matches: false,
  });

  const access_token = useMemo(
    () => accessToken || localStorage.getItem("access_token"),
    [accessToken]
  );

  const [tournaments, setTournaments] = useState([]);

  const fetchPlayer = useCallback(async (id) => {
    setLoading((prev) => ({ ...prev, player: true }));
    try {
      const response = await axios.get(api_v3_list_of_players_by_playerIds(id));
      if (response.status === 200 && response.data.length > 0) {
        setUserInfo(response.data[0]);
      } else {
        setError((prev) => ({ ...prev, player: true }));
      }
    } catch {
      setError((prev) => ({ ...prev, player: true }));
    } finally {
      setLoading((prev) => ({ ...prev, player: false }));
    }
  }, []);

  useEffect(() => {
    if (
      (!userInfo && !loading.player) ||
      (!loading.player && userInfo && userInfo.playerId !== playerId)
    ) {
      console.log(`UseEffect :: playerId: ${playerId}`);
      if (playerId) {
        fetchPlayer(playerId);
        setIsPublicProfile(true);
      } else if (user) {
        setUserInfo(typeof user === "string" ? JSON.parse(user) : user);
      }
    } else {
      console.log(
        `UseEffect :: playerId: ${playerId} | user: ${JSON.stringify(
          user
        )} | userInfo: ${JSON.stringify(userInfo)}`
      );
    }
  }, [playerId, user]);

  const clansLoaded = useRef(false);

  // Cargar clanes al montar el componente
  useEffect(() => {
    if (!clansLoaded.current) {
      const loadClans = async () => {
        setLoading((prev) => ({ ...prev, clans: true }));
        try {
          const response = await axios.get(api_v3_list_of_clans());
          if (response.status === 200) {
            const clansList = response.data.sort((a, b) =>
              a.name.localeCompare(b.name)
            );
            setClans(clansList);
          } else {
            setError((prev) => ({ ...prev, clans: true }));
          }
        } catch {
          setError((prev) => ({ ...prev, clans: true }));
        } finally {
          setLoading((prev) => ({ ...prev, clans: false }));
        }
      };

      loadClans();
      clansLoaded.current = true;
    }
  }, []);

  // Cargar torneos al montar el componente
  useEffect(() => {
    const loadTournaments = async () => {
      setLoading((prev) => ({ ...prev, tournaments: true }));
      try {
        const response = await axios.get(api_v3_list_of_tournaments());
        if (response.status === 200) {
          setTournaments(response.data);
        } else {
          setError((prev) => ({ ...prev, tournaments: true }));
        }
      } catch (error) {
        setError((prev) => ({ ...prev, tournaments: true }));
      } finally {
        setLoading((prev) => ({ ...prev, tournaments: false }));
      }
    };

    loadTournaments();
  }, []);

  // Actualizar username y clanId cuando userInfo cambie
  useEffect(() => {
    if (userInfo) {
      setUsername(userInfo.username || "");
      setSelectedClanId(userInfo.clanId || -1);
    }
  }, [userInfo]);

  // Cargar partidos
  useEffect(() => {
    if (userInfo && tournaments.length > 0) {
      const fetchMatches = async () => {
        for (const tournament of tournaments) {
          if (!matchesByTournament[tournament.tournamentId]) {
            try {
              const url = api_v3_get_matches_by_player_and_tournament(
                userInfo.playerId,
                tournament.tournamentId,
                false
              );
              const response = await axios.get(url);
              if (response.status === 200) {
                const matchesList = response.data.sort(
                  (a, b) => a.leagueDay - b.leagueDay
                );
                setMatchesByTournament((prev) => ({
                  ...prev,
                  [tournament.tournamentId]: matchesList,
                }));
              } else {
                setError((prev) => ({ ...prev, matches: true }));
              }
            } catch (error) {
              setError((prev) => ({ ...prev, matches: true }));
            }
          }
        }
      };

      fetchMatches();
    }
  }, [userInfo, tournaments]);

  useEffect(() => {
    if (clans.length > 0 && userInfo) {
      const clan =
        clans.find((clan) => clan.clanId === userInfo.clanId) ||
        clans.find((clan) => clan.name === "<No tengo clan>");
      if (clan) {
        setSelectedClanId(clan.clanId);
      }
    }
  }, [clans, userInfo]);

  const handleUsernameChange = (event) => {
    const newUsername = event.target.value;
    setUsername(newUsername);
    setShowSaveUsername(newUsername.length > 0);
  };

  const handleLogoutClick = () => {
    localStorage.clear();
    window.location.href = frontend_server;
  };

  const saveUsername = async () => {
    if (!access_token) {
      console.error(
        "Es necesario iniciar sesión para guardar el nombre de usuario"
      );
      return;
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const data = { ...userInfo, username };

    try {
      const response = await axios.post(
        api_v3_user_detail_update(),
        data,
        config
      );
      if (response.status === 200) {
        await refreshUser();
        setEditUsername(false);
      }
    } catch (error) {
      console.error("Error al guardar el nombre de usuario:", error);
    }
  };

  const saveClan = async () => {
    if (!access_token) {
      console.error("Es necesario iniciar sesión para guardar el clan");
      return;
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const data = { ...userInfo, clanId: selectedClanId };

    try {
      const response = await axios.post(
        api_v3_user_detail_update(),
        data,
        config
      );
      if (response.status === 200) {
        await refreshUser();
        setShowClanSelector(false);
      }
    } catch (error) {
      console.error("Error al guardar el clan:", error);
    }
  };

  if (loading.player) {
    return <Loading />;
  }

  if (!userInfo && !isPublicProfile) {
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  if (!userInfo || error.player) {
    return (
      <Wrapper className="page section section-center">
        Ha ocurrido un error cargando los datos del usuario.
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      {editUsername && (
        <Modal>
          <div className="modal-content">
            <div className="close-icon" onClick={() => setEditUsername(false)}>
              <TfiClose />
            </div>
            <h3>Edita tu usuario</h3>
            <div className="input-group">
              <InputFieldText
                title="Usuario"
                id="username"
                name="username"
                value={username}
                onChange={handleUsernameChange}
              />
              {showSaveUsername && (
                <div className="save-icon" onClick={saveUsername}>
                  <FaSave />
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
      {showClanSelector && (
        <Modal>
          <div className="modal-content">
            <div
              className="close-icon"
              onClick={() => setShowClanSelector(false)}
            >
              <TfiClose />
            </div>
            <h3>Selecciona un clan</h3>
            {loading.clans ? (
              <Loading />
            ) : error.clans ? (
              <p>Error al cargar los clanes. Intenta más tarde.</p>
            ) : (
              <>
                <div className="clan-list">
                  {clans.map((clan) => (
                    <div
                      key={clan.clanId}
                      className={`clan-item ${
                        clan.clanId === selectedClanId ? "selected" : ""
                      }`}
                      onClick={() => setSelectedClanId(clan.clanId)}
                    >
                      <img src={clan.image} alt={clan.name} />
                      <span>{clan.name}</span>
                    </div>
                  ))}
                </div>
                <button className="btn" onClick={saveClan}>
                  Guardar cambios
                </button>
              </>
            )}
          </div>
        </Modal>
      )}
      <Column>
        <div className="profile-card">
          <PlayerProfileCard
            playerId={userInfo.playerId}
            tournamentId={current_tournament}
            player={{
              ...userInfo,
              username,
              clanId: isPublicProfile ? userInfo.clanId : selectedClanId,
            }}
            loadingPlayer={false}
            errorPlayer={false}
          />
        </div>
        {!isPublicProfile && (
          <div className="edit-section">
            <h4>Edita tus datos</h4>
            <div className="edit-options">
              <div className="option" onClick={() => setEditUsername(true)}>
                <FaPen />
                <span>Editar nombre de usuario</span>
              </div>
              <div className="option" onClick={() => setShowClanSelector(true)}>
                <FaPen />
                <span>Editar clan</span>
              </div>
            </div>
            <button className="btn" onClick={handleLogoutClick}>
              Cerrar sesión
            </button>
          </div>
        )}
        <div className="history-section">
          <h4>Histórico participaciones LEA</h4>
          <TournamentHistory
            tournamentHistory={userInfo.tournamentHistory}
            tournaments={tournaments}
          />
        </div>
      </Column>
      <Column>
        <div className="row-statistics">
          {tournaments
            .slice() // Hacer una copia del array para evitar mutaciones
            .sort((a, b) => b.name.localeCompare(a.name)) // Ordenar por el atributo "name"
            .map((tournament) => (
              <div key={tournament.tournamentId}>
                <h4>{tournament.name}</h4>
                {matchesByTournament[tournament.tournamentId] ? (
                  <>
                    <MatchesList
                      title="Playoffs"
                      matches={matchesByTournament[
                        tournament.tournamentId
                      ].filter((match) => match.phase === "PLAYOFF")}
                    />
                    <MatchesList
                      title="Liga"
                      matches={matchesByTournament[
                        tournament.tournamentId
                      ].filter((match) => match.phase === "REGULAR_LEAGUE")}
                    />
                  </>
                ) : error.matches ? (
                  <p>No hay partidas</p>
                ) : (
                  <Loading />
                )}
              </div>
            ))}
        </div>
      </Column>
    </Wrapper>
  );
};

// Componente MatchesList
const MatchesList = ({ title, matches }) => (
  <MatchesContainer>
    <h5>{title}</h5>
    <div className="list">
      {matches.length === 0 ? (
        <p>No hay partidas</p>
      ) : (
        matches.map((match) => (
          <div className="match" key={match.matchId}>
            <span>{`Jornada ${match.leagueDay}`}</span>
            <MatchSummary {...match} />
          </div>
        ))
      )}
    </div>
  </MatchesContainer>
);

// Estilos con styled-components

const Wrapper = styled.section`
  display: flex;
  padding: 2rem;
  flex-wrap: wrap;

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

  .save-icon {
    color: black;
  }
`;

const Column = styled.div`
  flex: 1;
  min-width: 300px;
  margin: 1rem;

  .profile-card {
    margin-bottom: 2rem;
  }

  .edit-section,
  .history-section,
  .matches-section,
  .row-statistics {
    margin-bottom: 2rem;
  }

  .edit-options {
    display: flex;
    flex-direction: column;

    .option {
      display: flex;
      align-items: center;
      cursor: pointer;
      margin-bottom: 1rem;

      svg {
        margin-right: 0.5rem;
      }

      &:hover {
        color: var(--clr-red-light);
      }
    }
  }

  .btn {
    margin-top: 1rem;
  }

  /* Estilos responsivos */
  @media (max-width: 992px) {
    width: 100%;
    max-width: 100%;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5); /* Fondo semi-transparente */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000; /* Asegura que el modal esté por encima de otros elementos */

  .modal-content {
    background: var(--clr-grey-1);
    padding: 2rem;
    position: relative;
    width: 90vw;
    overflow-y: auto;
    border-radius: 8px; /* Esquinas redondeadas para una mejor estética */
    color: black;

    .close-icon {
      position: absolute;
      top: 1rem;
      right: 1rem;
      cursor: pointer;
      font-size: 1.5rem;

      &:hover {
        color: var(--clr-red-light);
      }
    }

    h3 {
      margin-bottom: 1.5rem;
    }

    .input-group {
      display: flex;
      align-items: center;

      .save-icon {
        margin-left: 0.5rem;
        cursor: pointer;
        font-size: 1.5rem;

        &:hover {
          color: var(--clr-green-dark);
        }
      }
    }

    .clan-list {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 1rem;

      .clan-item {
        cursor: pointer;
        width: 6rem;
        margin: 0.5rem;
        text-align: center;
        transition: transform 0.2s;

        img {
          width: 100%;
          border-radius: 50%; /* Para imágenes circulares */
        }

        span {
          margin-top: 0.5rem;
          display: block;
          font-size: 0.9rem;
        }

        &.selected {
          border: 2px solid var(--clr-primary);
        }

        &:hover {
          transform: scale(1.05);
        }
      }
    }

    .btn {
      margin-top: 1.5rem;
      width: 100%;
    }
  }
`;

const MatchesContainer = styled.div`
  h5 {
    margin-top: 2rem;
  }
  .list {
    display: flex;
    flex-direction: column;

    .match {
      margin-bottom: 1rem;
    }
  }
`;

export default Profile;
