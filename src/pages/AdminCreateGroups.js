import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";
import * as XLSX from "xlsx";
import {
  api_v3_get_tournament_by_id,
  api_v3_list_of_players_admin,
  api_v3_get_classification,
  api_v3_get_aoe2_player_info,
} from "../utils/constants";
import { TfiAngleLeft } from "react-icons/tfi";
import { Loading, Aoe2InfoPopup } from "../components";
import { Modal, Space, Button } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

const AOE2_RESOURCES = [
  {
    url: "https://aoe2.net/#aoe2de-profile-",
    icon: "aoe2net.png",
    alt: "AoE2 Net",
  },
  {
    url: "https://smurf.new-chapter.eu/check_player?player_id=",
    icon: "smurf.svg",
    alt: "Smurf database",
  },
  {
    url: "https://www.aoe2insights.com/user/",
    icon: "aoe2insights.webp",
    alt: "AoE2 Insights",
  },
  {
    url: "https://aoe2.gg/profile/",
    icon: "aoe2_gg.svg",
    alt: "AoE2.gg",
  },
];

const AdminCreateGroups = () => {
  const { tournamentId } = useParams();
  const { user, accessToken } = useNavContext();
  const [tournamentInfo, setTournamentInfo] = useState(null);
  const [players, setPlayers] = useState([]);
  const [playerDivisionMap, setPlayerDivisionMap] = useState({});
  const [playerDivisionSelection, setPlayerDivisionSelection] = useState({});
  const [loadingTournament, setLoadingTournament] = useState(false);
  const [loadingClassifications, setLoadingClassifications] = useState(false);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [playerEloMap, setPlayerEloMap] = useState({});
  const [loadingElo, setLoadingElo] = useState({});

  const exportPlayersToExcel = (playersList) => {
    if (!playersList || playersList.length === 0) {
      alert("No hay jugadores para exportar");
      return;
    }

    const worksheetData = playersList.map((player) => {
      const divisionId = playerDivisionMap[player.playerId];
      const division = tournamentInfo?.divisions.find(
        (div) => div.divisionId === divisionId
      );

      const isInPromotion = promotionsNames.includes(player.username);
      const isInRelegation = relegationNames.includes(player.username);

      return {
        ID: player.playerId,
        Username: player.username,
        "Discord ID": player.discordId,
        Division: division ? division.name : "Sin asignar",
        ELO: playerEloMap[player.playerId] || "Sin ELO",
        Promoción: isInPromotion ? "Sí" : "No",
        Relegación: isInRelegation ? "Sí" : "No",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Jugadores");

    const columnWidths = [
      { wch: 40 },
      { wch: 20 },
      { wch: 20 },
      { wch: 15 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
    ];
    worksheet["!cols"] = columnWidths;

    const date = new Date();
    const dateStr = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const fileName = `jugadores_${dateStr}.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };

  const promotionsNames = [];
  const relegationNames = [];

  const promotions = [
    "6fc11755-19ea-44cd-8512-13305c9e9ab5",
    "7bf5531c-e75b-4b73-9c42-f29df3a896d5",
    "6bf37ede-ba49-4f78-abbf-27c4585b3ef7",
    "f58bb91e-49be-4b67-bfc5-374f0f41d440",
    "f82cf1fa-392e-4f28-8a8b-81326bfdea32",
    "219117a7-8bc6-45f1-8dfe-aa1281d742d2",
    "b9569933-37c6-46ed-9937-51f2b358339b",
    "9c584422-7bff-4000-9a8d-65875c3ff0d5",
    "0ccce141-cbab-4ea3-9ac2-052bd940d870",
    "fd961956-86a2-4f37-91b0-3277abb82eed",
    "ee179367-08bc-4921-8641-50971a868211",
    "f6d60f05-2813-4efb-87ef-c270c8d99cda",
    "6ba681bd-51dc-4793-bddd-0a387f0d1a44",
    "6bc8613d-e630-4190-bcd3-4a0442105fcf",
    "1f37d56c-eea4-4f38-81e8-d80ea88d6e9d",
    "8422382d-1e04-44d8-af5c-34ec2e96bb1b",
    "1a9c7283-00fe-4958-b062-766ea336756e",
  ];

  const relegations = [
    "573bfecb-30a6-4c55-9fbc-cc5f8b645fb9",
    "86f90d6e-4649-4d1a-b58f-3b7308fa0eeb",
    "69154b48-6413-4599-b3be-a9ceabe1dbc9",
    "671b04f4-ac65-4ebf-9e9f-c793d3610dee",
    "b724b324-ad2b-48b1-aa40-db768d90e9da",
    "203e3683-e42b-4e62-a07d-9b25a75760d0",
    "29389d81-91dd-44db-be9f-cc860181de59",
    "93e29ec2-aa60-4bcb-9d70-a7281824e593",
    "42be3ff5-70e5-42c1-835b-bf02892a3778",
    "14564eaa-d5e0-4f7d-9c14-e525e51d7651",
    "efcbfc02-366d-43b1-ba3d-b0a9f5704c60",
    "af91158d-5f22-4d7b-a714-1d5f57572908",
    "a0f30ace-193e-483c-a695-0c9612c33379",
    "7fd389d9-0846-4e1b-8f40-694c8a140d68",
    "9b8c942d-9cfe-4991-b47e-b94aaba522dd",
  ];

  const fetchTournamentInfo = async (tournamentId) => {
    if (!tournamentId) return;
    setLoadingTournament(true);
    try {
      const response = await axios.get(
        api_v3_get_tournament_by_id(tournamentId),
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setTournamentInfo(response.data);
    } catch (error) {
      console.error("Error fetching tournament info:", error);
    }
    setLoadingTournament(false);
  };

  const fetchAllClassifications = async (divisions) => {
    setLoadingClassifications(true);
    const playerDivisionInfo = {};

    for (const division of divisions) {
      for (const group of division.groups) {
        try {
          const response = await axios.get(
            api_v3_get_classification(division.divisionId, group.groupId),
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );

          const classification = response.data;
          const playersData = classification.players;

          playersData.forEach((player) => {
            playerDivisionInfo[player.playerId] = division.divisionId;
          });
        } catch (error) {
          console.error(
            `Error fetching classification for division ${division.divisionId} and group ${group.groupId}:`,
            error
          );
        }
      }
    }

    setPlayerDivisionMap(playerDivisionInfo);
    setLoadingClassifications(false);
  };

  const fetchPlayerElo = async (playerId) => {
    setLoadingElo((prev) => ({ ...prev, [playerId]: true }));

    try {
      const response = await axios.get(api_v3_get_aoe2_player_info(playerId), {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const avgElo = response.data.aoe2Info.avgElo;

      setPlayerEloMap((prev) => ({
        ...prev,
        [playerId]: avgElo,
      }));
    } catch (error) {
      console.error(`Error fetching elo for player ${playerId}:`, error);
    }

    setLoadingElo((prev) => ({ ...prev, [playerId]: false }));
  };

  const fetchPlayers = async (tournamentId) => {
    setLoadingPlayers(true);
    try {
      const response = await axios.get(
        api_v3_list_of_players_admin(tournamentId, false),
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const approvedPlayers = response.data.filter((player) =>
        player.tournamentHistory.some(
          (history) =>
            history.tournamentId === tournamentId &&
            history.status === "APPROBED"
        )
      );

      setPlayers(approvedPlayers);

      approvedPlayers.forEach((player) => {
        if (!playerEloMap[player.playerId]) {
          fetchPlayerElo(player.playerId);
        }
      });
    } catch (error) {
      console.error("Error fetching players:", error);
    }
    setLoadingPlayers(false);
  };

  const handleDivisionChange = (playerId, divisionId) => {
    setPlayerDivisionSelection((prevSelection) => ({
      ...prevSelection,
      [playerId]: divisionId,
    }));
  };

  useEffect(() => {
    if (tournamentId) {
      fetchTournamentInfo(tournamentId);
    }
  }, [tournamentId]);

  useEffect(() => {
    if (tournamentId) {
      fetchPlayers(tournamentId);
    }
  }, [tournamentId]);

  useEffect(() => {
    if (tournamentInfo) {
      fetchAllClassifications(tournamentInfo.divisions);
    }
  }, [tournamentInfo]);

  return (
    <Wrapper>
      <article>
        <div className="title">
          <h2>Admin create groups</h2>
          <div className="underline"></div>
        </div>
        <div className="other-options">
          <Link to="/admin/" className="btn">
            <TfiAngleLeft />
            Admin Home
          </Link>
        </div>
        <DivisionList
          tournamentInfo={tournamentInfo}
          loadingTournament={loadingTournament}
          loadingClassifications={loadingClassifications}
          playerDivisionSelection={playerDivisionSelection}
        />
        <PlayerList
          players={players}
          playerDivisionMap={playerDivisionMap}
          tournamentInfo={tournamentInfo}
          loadingPlayers={loadingPlayers}
          accessToken={accessToken}
          handleDivisionChange={handleDivisionChange}
          playerEloMap={playerEloMap}
          loadingElo={loadingElo}
          exportPlayersToExcel={exportPlayersToExcel}
          promotions={promotions}
          relegations={relegations}
        />
      </article>
    </Wrapper>
  );
};

const DivisionList = ({
  tournamentInfo,
  loadingTournament,
  loadingClassifications,
  playerDivisionSelection,
}) => {
  if (loadingTournament || loadingClassifications) {
    return <Loading />;
  }

  if (!tournamentInfo) {
    return <p>Loading tournament information...</p>;
  }

  const divisionCounts = tournamentInfo.divisions.reduce((acc, division) => {
    acc[division.divisionId] = Object.values(playerDivisionSelection).filter(
      (selectedDivisionId) => selectedDivisionId === division.divisionId
    ).length;
    return acc;
  }, {});

  return (
    <DivisionListWrapper>
      <h3>Divisions</h3>
      <ul>
        {tournamentInfo.divisions.map((division) => (
          <li key={division.divisionId}>
            <img src={division.image} alt={division.name} width="100" />
            <span>{division.name}</span>
            <span> ({divisionCounts[division.divisionId]} players)</span>
          </li>
        ))}
      </ul>
    </DivisionListWrapper>
  );
};

const PlayerList = ({
  players,
  playerDivisionMap,
  tournamentInfo,
  loadingPlayers,
  accessToken,
  handleDivisionChange,
  playerEloMap,
  loadingElo,
  exportPlayersToExcel,
  promotions,
  relegations,
}) => {
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showInfoPopup, setShowInfoPopup] = useState(false);

  const getAvgElo = (playerId) => {
    const defaultElos = {};

    const avg_elo = playerEloMap[playerId];
    return avg_elo && avg_elo > 0 ? avg_elo : defaultElos[playerId] || 0;
  };

  const sortedPlayers = [...players].sort((a, b) => {
    const eloA = getAvgElo(a.playerId);
    const eloB = getAvgElo(b.playerId);
    return eloB - eloA;
  });

  if (loadingPlayers) {
    return <Loading />;
  }

  return (
    <PlayerListWrapper>
      <div className="player-list-header">
        <h3>Players ({players.length})</h3>
        <button
          className="btn"
          onClick={() => exportPlayersToExcel(players)}
          disabled={players.length === 0}
        >
          Export to Excel
        </button>
      </div>
      <ul>
        {sortedPlayers.map((player) => {
          const isLoadingElo = loadingElo[player.playerId];

          return (
            <li key={player.playerId}>
              <img
                src={player.discordAvatarURL}
                alt={player.username}
                width="50"
              />
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span>{player.username}</span>
                <InfoCircleOutlined
                  style={{ color: "#1890ff", cursor: "pointer" }}
                  onClick={() => {
                    setSelectedPlayer(player);
                    setShowInfoPopup(true);
                  }}
                />
              </div>
              <div className="status-icons">
                {promotions.includes(player.playerId) && (
                  <img
                    src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/promotion.png"
                    alt="promotion"
                    width="25"
                  />
                )}
                {relegations.includes(player.playerId) && (
                  <img
                    src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/relegation.png"
                    alt="relegation"
                    width="25"
                  />
                )}
              </div>
              <select
                value={playerDivisionMap[player.playerId] || ""}
                onChange={(e) =>
                  handleDivisionChange(player.playerId, e.target.value)
                }
              >
                <option value="">Select Division</option>
                {tournamentInfo?.divisions.map((division) => (
                  <option key={division.divisionId} value={division.divisionId}>
                    {division.name}
                  </option>
                ))}
              </select>
              <span>
                {isLoadingElo ? <Loading /> : getAvgElo(player.playerId)}
              </span>
            </li>
          );
        })}
      </ul>

      <Modal
        className="dark-theme-modal"
        style={{
          top: 20,
          maxWidth: "90vw",
          width: "90vw",
        }}
        centered
        width="90vw"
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
        title={null}
        open={showInfoPopup}
        onCancel={() => {
          setSelectedPlayer(null);
          setShowInfoPopup(false);
        }}
        footer={null}
      >
        {selectedPlayer && (
          <Aoe2InfoPopup
            setOpenPopup={setShowInfoPopup}
            user={selectedPlayer}
            resources={AOE2_RESOURCES}
          />
        )}
      </Modal>
    </PlayerListWrapper>
  );
};

const Wrapper = styled.section`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  background: #1a1a1a;
  min-height: 100vh;

  .title {
    margin-bottom: 2rem;

    h2 {
      color: var(--clr-primary-5);
      font-size: 2rem;
      color: #fff;
    }

    .underline {
      width: 100px;
      height: 4px;
      background: var(--clr-primary-5);
      margin-top: 0.5rem;
    }
  }

  .other-options {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;

    .btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      border-radius: 0.25rem;
      background: #2d3748;
      color: #fff;
      border: 1px solid #4a5568;
      transition: all 0.3s;

      &:hover {
        background: #4a5568;
        transform: translateY(-2px);
      }
    }
  }
`;

const DivisionListWrapper = styled.div`
  background: #2d3748;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  margin: 2rem 0;

  h3 {
    color: #fff;
    margin-bottom: 1.5rem;
    font-size: 1.5rem;
  }

  ul {
    list-style-type: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1.5rem;

    li {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1rem;
      background: #1a202c;
      border-radius: 0.5rem;
      border: 1px solid #4a5568;
      transition: transform 0.3s ease;

      &:hover {
        transform: translateY(-5px);
        border-color: var(--clr-primary-5);
      }

      img {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: 0.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        margin-bottom: 1rem;
      }

      span {
        text-align: center;
        color: #e2e8f0;
        font-weight: 500;
      }
    }
  }
`;

const PlayerListWrapper = styled.div`
  background: #2d3748;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  margin: 2rem 0;

  .player-list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;

    h3 {
      color: #fff;
      font-size: 1.5rem;
    }

    button {
      background: #4a5568;
      color: #fff;
      padding: 0.5rem 1rem;
      border-radius: 0.25rem;
      border: 1px solid #4a5568;
      transition: all 0.3s;

      &:hover {
        background: #2d3748;
        transform: translateY(-2px);
      }

      &:disabled {
        background: #1a202c;
        border-color: #2d3748;
        cursor: not-allowed;
        transform: none;
      }
    }
  }

  ul {
    list-style-type: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 1rem;

    li {
      display: grid;
      grid-template-columns: 50px minmax(120px, 200px) 30px 150px 100px;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: #1a202c;
      border-radius: 0.5rem;
      border: 1px solid #4a5568;
      transition: all 0.3s;

      &:hover {
        transform: translateX(5px);
        border-color: var(--clr-primary-5);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
      }

      img {
        width: 50px;
        height: 50px;
        object-fit: cover;
        border-radius: 50%;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
      }

      span {
        color: #e2e8f0;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        &:last-child {
          justify-self: end;
          color: var(--clr-primary-5);
        }
      }

      select {
        padding: 0.5rem;
        border-radius: 0.25rem;
        border: 1px solid #4a5568;
        background: #2d3748;
        color: #e2e8f0;
        cursor: pointer;
        width: 100%;

        &:hover {
          border-color: var(--clr-primary-5);
        }

        &:focus {
          outline: none;
          border-color: var(--clr-primary-5);
          box-shadow: 0 0 0 2px rgba(66, 153, 225, 0.3);
        }

        option {
          background: #1a202c;
          color: #e2e8f0;
        }
      }
    }

    .status-icons {
      display: flex;
      justify-content: center;
      align-items: center;

      img {
        width: 20px;
        height: 20px;
        border-radius: 0;
        box-shadow: none;
        margin: 0;
      }
    }
  }
`;

export default AdminCreateGroups;
