import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavContext } from "../context/nav_context";
import { useParams } from "react-router-dom";
import {
  api_v3_user_detail_update,
  frontend_server,
  current_tournament,
} from "../utils/constants";
import axios from "axios";
import { Loading, TournamentHistory, ClanSelector } from "../components";
import { Modal, Input } from "antd";
import { PlayerProfileCard } from "../components/match";

import { usePlayerData } from "../hooks/usePlayerData";
import { useTournamentData } from "../hooks/useTournamentData";
import { useMatchData } from "../hooks/useMatchData";
import { useClansData } from "../hooks/useClansData";

import TournamentSelect from "../components/profile/TournamentSelect";
import MatchList from "../components/profile/MatchList";
import EditProfileSection from "../components/profile/EditProfileSection";
import UsernameEditModal from "../components/profile/UsernameEditModal";

const Profile = () => {
  const { playerId } = useParams();
  const { user, accessToken, refreshUser } = useNavContext();
  const access_token = accessToken || localStorage.getItem("access_token");

  const [isPublicProfile, setIsPublicProfile] = useState(false);
  const [editUsername, setEditUsername] = useState(false);
  const [username, setUsername] = useState("");
  const [showClanSelector, setShowClanSelector] = useState(false);
  const [showAvatarEdit, setShowAvatarEdit] = useState(false);
  const [selectedClanId, setSelectedClanId] = useState(-1);

  const {
    loading: loadingPlayer,
    error: errorPlayer,
    playerData,
    fetchPlayer,
    setPlayerData,
  } = usePlayerData();

  const {
    loading: loadingTournaments,
    error: errorTournaments,
    tournaments,
    selectedTournamentId,
    setSelectedTournamentId,
  } = useTournamentData();

  const { loading: loadingClans, error: errorClans, clans } = useClansData();

  const {
    loading: loadingMatches,
    error: errorMatches,
    matchesByTournament,
    fetchMatchesByTournament,
  } = useMatchData();

  useEffect(() => {
    if (playerId) {
      fetchPlayer(playerId);
      setIsPublicProfile(true);
    } else if (user) {
      setPlayerData(typeof user === "string" ? JSON.parse(user) : user);
    }
  }, [playerId, user, fetchPlayer, setPlayerData]);

  useEffect(() => {
    if (playerData) {
      setUsername(playerData.username || "");
      setSelectedClanId(playerData.clanId || -1);
    }
  }, [playerData]);

  useEffect(() => {
    if (playerData && selectedTournamentId) {
      fetchMatchesByTournament(playerData.playerId, selectedTournamentId);
    }
  }, [selectedTournamentId, playerData, fetchMatchesByTournament]);

  const handleUsernameChange = (event) => {
    const newUsername = event.target.value;
    setUsername(newUsername);
  };

  const handleLogoutClick = () => {
    localStorage.clear();
    window.location.href = frontend_server;
  };

  const handleCloseUsernameModal = () => {
    setEditUsername(false);
    setUsername(playerData?.username || "");
  };

  const handleTournamentChange = (event) => {
    setSelectedTournamentId(event.target.value);
  };

  const saveUsername = async () => {
    if (!access_token) {
      console.error(
        "Es necesario iniciar sesión para guardar el nombre de usuario"
      );
      return;
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const data = { ...playerData, username };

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

  const saveAvatar = async () => {
    if (!access_token) {
      console.error("Es necesario iniciar sesión para guardar el avatar");
      return;
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const data = { ...playerData };

    try {
      const response = await axios.post(
        api_v3_user_detail_update(),
        data,
        config
      );
      if (response.status === 200) {
        await refreshUser();
        setShowAvatarEdit(false);
      }
    } catch (error) {
      console.error("Error al guardar el avatar:", error);
    }
  };

  const saveClan = async () => {
    if (!access_token) {
      console.error("Es necesario iniciar sesión para guardar el clan");
      return;
    }
    const config = { headers: { Authorization: `Bearer ${access_token}` } };
    const data = { ...playerData, clanId: selectedClanId };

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

  if (loadingPlayer) {
    return <Loading />;
  }

  if (!playerData && !isPublicProfile) {
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  if (!playerData || errorPlayer) {
    return (
      <Wrapper className="page section section-center">
        Ha ocurrido un error cargando los datos del usuario.
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <UsernameEditModal
        isOpen={editUsername}
        onClose={handleCloseUsernameModal}
        username={username}
        onChange={handleUsernameChange}
        onSave={saveUsername}
      />
      {showClanSelector && (
        <ClanSelector
          isOpen={true}
          onClose={() => setShowClanSelector(false)}
          clans={clans}
          selectedClanId={selectedClanId}
          onSelectClan={setSelectedClanId}
          onSave={saveClan}
          loading={loadingClans}
          error={errorClans}
        />
      )}

      <Modal
        title="Editar URL del avatar"
        open={showAvatarEdit}
        onOk={saveAvatar}
        onCancel={() => setShowAvatarEdit(false)}
        okButtonProps={{ disabled: !playerData?.discordAvatarURL }}
        styles={{
          body: {
            background: "#141414",
            padding: "24px",
            color: "#fff",
          },
          header: {
            background: "#141414",
            borderBottom: "1px solid #303030",
          },
          mask: {
            backgroundColor: "rgba(0, 0, 0, 0.85)",
          },
          content: {
            background: "#141414",
            borderRadius: "8px",
            boxShadow: "0 0 8px rgba(0,0,0,0.3)",
          },
        }}
      >
        <Input
          placeholder="URL del avatar"
          value={playerData?.discordAvatarURL || ""}
          onChange={(e) => {
            setPlayerData((prev) => ({
              ...prev,
              discordAvatarURL: e.target.value,
            }));
          }}
          style={{
            backgroundColor: "#1f1f1f",
            borderColor: "#434343",
            color: "#fff",
          }}
        />
      </Modal>

      <Column>
        <div className="profile-card">
          <div
            style={{ cursor: !isPublicProfile ? "pointer" : "default" }}
            onClick={() => {
              if (!isPublicProfile) {
                setShowAvatarEdit(true);
              }
            }}
          >
            <PlayerProfileCard
              playerId={playerData.playerId}
              tournamentId={current_tournament}
              player={{
                ...playerData,
                username,
                clanId: isPublicProfile ? playerData.clanId : selectedClanId,
              }}
              loadingPlayer={false}
              errorPlayer={false}
            />
          </div>
        </div>

        {!isPublicProfile && (
          <EditProfileSection
            onEditUsername={() => setEditUsername(true)}
            onEditClan={() => setShowClanSelector(true)}
            onLogout={handleLogoutClick}
          />
        )}

        <div className="history-section glass-card" style={{ padding: "1.5rem", marginTop: "2rem" }}>
          <h4 className="gradient-text">Histórico participaciones LEA</h4>
          <TournamentHistory
            tournamentHistory={playerData.tournamentHistory}
            tournaments={tournaments}
          />
        </div>
      </Column>

      <Column>
        <div className="row-statistics glass-card" style={{ padding: "1.5rem" }}>
          <TournamentSelect
            tournaments={tournaments}
            selectedId={selectedTournamentId}
            onChange={handleTournamentChange}
          />

          {selectedTournamentId && matchesByTournament[selectedTournamentId] ? (
            <>
              <MatchList
                title={<span className="gradient-text">Playoffs</span>}
                matches={matchesByTournament[selectedTournamentId].filter(
                  (match) => match.phase === "PLAYOFF"
                )}
              />
              <MatchList
                title={<span className="gradient-text">Liga</span>}
                matches={matchesByTournament[selectedTournamentId].filter(
                  (match) => match.phase === "REGULAR_LEAGUE"
                )}
              />
            </>
          ) : errorMatches ? (
            <p>No hay partidas</p>
          ) : (
            <Loading />
          )}
        </div>
      </Column>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  display: flex;
  padding: 2rem;
  flex-wrap: wrap;
`;

const Column = styled.div`
  flex: 1;
  min-width: 300px;
  margin: 1rem;
`;

export default Profile;
