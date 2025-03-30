import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";
import * as XLSX from "xlsx";
import {
  api_v3_get_tournament_by_id,
  api_v3_list_of_tournaments,
  api_v3_list_of_players_admin, // Importamos el método para obtener la lista de jugadores
  api_v3_get_classification, // Importamos el método para obtener la clasificación
  api_v3_get_aoe2_player_info,
} from "../utils/constants";
import { TfiAngleLeft } from "react-icons/tfi";
import { Loading } from "../components"; // Importamos el componente Loading

const AdminCreateGroups = () => {
  const { tournamentId } = useParams();
  const { user, accessToken } = useNavContext();
  const [selectedTournamentId, setSelectedTournamentId] = useState(null); // No cargamos por defecto
  const [tournamentInfo, setTournamentInfo] = useState(null);
  const [players, setPlayers] = useState([]);
  const [playerDivisionMap, setPlayerDivisionMap] = useState({});
  const [playerDivisionSelection, setPlayerDivisionSelection] = useState({}); // Estado para la selección de divisiones
  const [loadingTournament, setLoadingTournament] = useState(false);
  const [loadingClassifications, setLoadingClassifications] = useState(false);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [playerEloMap, setPlayerEloMap] = useState({}); // Estado para almacenar el avgElo de cada jugador
  const [loadingElo, setLoadingElo] = useState({}); // Estado para el loading de cada jugador

  // Función para exportar la lista de jugadores a Excel
  const exportPlayersToExcel = (playersList) => {
    if (!playersList || playersList.length === 0) {
      alert("No hay jugadores para exportar");
      return;
    }

    // Preparamos los datos para el Excel
    const worksheetData = playersList.map((player) => {
      // Obtenemos la división del jugador
      const divisionId = playerDivisionMap[player.playerId];
      const division = tournamentInfo?.divisions.find(
        (div) => div.divisionId === divisionId
      );

      // Verificamos si el jugador está en promoción o relegación
      const isInPromotion = promotionsNames.includes(player.username);
      const isInRelegation = relegationNames.includes(player.username);

      // Creamos el objeto con los datos del jugador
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

    // Creamos el libro de Excel
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Jugadores");

    // Ajustamos el ancho de las columnas
    const columnWidths = [
      { wch: 40 }, // ID
      { wch: 20 }, // Username
      { wch: 20 }, // Discord ID
      { wch: 15 }, // Division
      { wch: 10 }, // ELO
      { wch: 10 }, // Promoción
      { wch: 10 }, // Relegación
    ];
    worksheet["!cols"] = columnWidths;

    // Generamos el nombre del archivo con la fecha actual
    const date = new Date();
    const dateStr = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const fileName = `jugadores_${dateStr}.xlsx`;

    // Descargamos el archivo
    XLSX.writeFile(workbook, fileName);
  };

  const promotionsNames = [
    "DM The Death",
    "pume",
    "reyo",
    "carlos_xx",
    "mataku_",
    "exmerior",
    "rioukay",
    "xavi_rosendo",
    "raulafan",
    "trukos",
    "selava",
    "lucelar",
    "tatanka",
    "chaosreigns",
    "gunlok",
    "mircan",
  ];

  const relegationNames = [
    ".eramo",
    "holland89",
    "godrick23",
    "maciro",
    "murturul",
    "frozito.",
    "drunkaoe",
    "_legionario_",
    "sakrafina",
    "piluvatar",
    "bombonasesino",
    "siep_s",
    "hocicofregao",
    "curro610",
    "ggraells",
  ];

  // Función para obtener la información del torneo seleccionado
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

  // Función para obtener todas las clasificaciones de todos los grupos
  const fetchAllClassifications = async (divisions) => {
    setLoadingClassifications(true);
    const playerDivisionInfo = {};

    // Iteramos sobre las divisiones
    for (const division of divisions) {
      // Iteramos sobre los grupos de la división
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

          // Guardamos la información de los players en relación con su división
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

    // Actualizamos el mapa de playerId -> divisionId
    setPlayerDivisionMap(playerDivisionInfo);
    setLoadingClassifications(false);
  };

  // Función para obtener el avgElo de cada jugador
  const fetchPlayerElo = async (playerId) => {
    setLoadingElo((prev) => ({ ...prev, [playerId]: true })); // Activamos el loading para el jugador

    try {
      const response = await axios.get(api_v3_get_aoe2_player_info(playerId), {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const avgElo = response.data.aoe2Info.avgElo;

      setPlayerEloMap((prev) => ({
        ...prev,
        [playerId]: avgElo, // Guardamos el avgElo del jugador
      }));
    } catch (error) {
      console.error(`Error fetching elo for player ${playerId}:`, error);
    }

    setLoadingElo((prev) => ({ ...prev, [playerId]: false })); // Desactivamos el loading para el jugador
  };

  // Función para obtener la lista de jugadores, solo si el torneo ha sido seleccionado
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

      // Filtramos solo los jugadores con el estado "APPROBED" en el torneo seleccionado
      const approvedPlayers = response.data.filter((player) =>
        player.tournamentHistory.some(
          (history) =>
            history.tournamentId === tournamentId &&
            history.status === "APPROBED"
        )
      );

      setPlayers(approvedPlayers);

      // Obtenemos el ELO de cada jugador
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

  // Efecto para obtener la info del torneo cuando se selecciona uno
  useEffect(() => {
    if (selectedTournamentId) {
      fetchTournamentInfo(selectedTournamentId);
    }
  }, [selectedTournamentId]);

  // Efecto para obtener las clasificaciones cuando ya tenemos la info del torneo
  useEffect(() => {
    if (tournamentInfo) {
      fetchAllClassifications(tournamentInfo.divisions);
      fetchPlayers(tournamentId); // Obtenemos los jugadores después de seleccionar el torneo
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
        <TournamentSelector
          accessToken={accessToken}
          setSelectedTournamentId={setSelectedTournamentId}
        />
        <DivisionList
          tournamentInfo={tournamentInfo}
          loadingTournament={loadingTournament}
          loadingClassifications={loadingClassifications}
          playerDivisionSelection={playerDivisionSelection} // Pasamos el estado de selección de divisiones
        />
        <PlayerList
          players={players}
          playerDivisionMap={playerDivisionMap}
          tournamentInfo={tournamentInfo}
          loadingPlayers={loadingPlayers}
          accessToken={accessToken}
          handleDivisionChange={handleDivisionChange} // Pasamos la función de manejo de selección de división
          playerEloMap={playerEloMap}
          loadingElo={loadingElo}
          exportPlayersToExcel={exportPlayersToExcel}
        />
      </article>
    </Wrapper>
  );
};

// Componente para el dropdown de torneos
const TournamentSelector = ({ accessToken, setSelectedTournamentId }) => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTournament, setSelectedTournament] = useState("");

  // Función para obtener los torneos
  const fetchTournaments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(api_v3_list_of_tournaments(), {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setTournaments(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching tournaments:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  const handleTournamentChange = (e) => {
    const tournamentId = e.target.value;
    setSelectedTournament(tournamentId);
    setSelectedTournamentId(tournamentId); // Notificamos al componente padre del torneo seleccionado
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <TournamentSelectorWrapper>
      <label htmlFor="tournament">Select Tournament:</label>
      <select
        id="tournament"
        value={selectedTournament}
        onChange={handleTournamentChange}
      >
        <option value="">Select a tournament</option>
        {tournaments.map((tournament) => (
          <option key={tournament.tournamentId} value={tournament.tournamentId}>
            {tournament.name}
          </option>
        ))}
      </select>
    </TournamentSelectorWrapper>
  );
};

// Componente para listar las divisiones con imagen y un contador de jugadores seleccionados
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
    return <p>Select a tournament to view divisions.</p>;
  }

  // Contador de jugadores por división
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

// Componente para listar los jugadores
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
}) => {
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

  const getAvgElo = (playerId) => {
    let avg_elo = playerEloMap[playerId];
    if (playerId === "93df9f71-ab73-4a72-a61c-60027e29b4d3") {
      console.log(`playerId: ${playerId}, avg_elo: ${avg_elo}`);
    }
    if (avg_elo && avg_elo > 0) {
      return avg_elo;
    } else {
      if (playerId === "31bd36aa-2eb3-4a9d-ad75-1ae77052275f") {
        return 1250;
      } else if (playerId === "d97e59c8-46dc-4a64-8273-c42bd5048a85") {
        return 750;
      } else if (playerId === "417a9b10-b9ca-495d-b2ca-2b7501989bc9") {
        return 1000;
      } else if (playerId === "93df9f71-ab73-4a72-a61c-60027e29b4d3") {
        return 1000;
      } else if (playerId === "fd961956-86a2-4f37-91b0-3277abb82eed") {
        return 1540;
      } else if (playerId === "8422382d-1e04-44d8-af5c-34ec2e96bb1b") {
        return 1305;
      }
      return playerEloMap[playerId];
    }
  };

  const sortedPlayers = [...players].sort((a, b) => {
    const eloA = getAvgElo(a.playerId); // Si no tiene elo, le damos 0 temporalmente
    const eloB = getAvgElo(b.playerId); // Si no tiene elo, le damos 0 temporalmente
    return eloB - eloA; // Ordenamos de mayor a menor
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
          // Obtenemos la división de este jugador o '?' si no tiene división en este torneo
          const divisionId = playerDivisionMap[player.playerId];
          const divisionImage =
            tournamentInfo?.divisions.find(
              (division) => division.divisionId === divisionId
            )?.image || null; // Obtenemos la imagen de la división

          const avgElo = playerEloMap[player.playerId];
          const isLoadingElo = loadingElo[player.playerId];

          // Verificamos si el jugador está en promotions o relegations
          const isInPromotion = promotions.includes(player.playerId);
          const isInRelegation = relegations.includes(player.playerId);

          return (
            <li key={player.playerId}>
              <img
                src={player.discordAvatarURL}
                alt={player.username}
                width="50"
              />
              <span>{player.username}</span>
              {divisionImage ? (
                <img
                  src={divisionImage}
                  alt="division"
                  width="50"
                  style={{ marginLeft: "10px" }}
                />
              ) : (
                <span style={{ marginLeft: "10px" }}>?</span>
              )}

              {/* Si está en promotions, pintamos el ícono de promoción */}
              {isInPromotion && (
                <img
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/promotion.png"
                  alt="promotion"
                  width="50"
                  style={{ marginLeft: "10px" }}
                />
              )}

              {/* Si está en relegations, pintamos el ícono de relegación */}
              {isInRelegation && (
                <img
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/relegation.png"
                  alt="relegation"
                  width="50"
                  style={{ marginLeft: "10px" }}
                />
              )}

              {/* Dropdown para seleccionar una división */}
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

              {/* Mostramos el avgElo o un indicador de carga */}
              <span style={{ marginLeft: "10px" }}>
                {isLoadingElo ? (
                  <Loading />
                ) : avgElo ? (
                  getAvgElo(player.playerId)
                ) : (
                  getAvgElo(player.playerId)
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </PlayerListWrapper>
  );
};

const Wrapper = styled.section`
  .other-options {
    display: flex;
    gap: 1rem;
    margin-bottom: 1rem;
  }
`;

const TournamentSelectorWrapper = styled.div`
  margin: 1rem 0;

  label {
    margin-right: 1rem;
    font-weight: bold;
  }

  select {
    padding: 0.5rem;
    font-size: 1rem;
  }
`;

const DivisionListWrapper = styled.div`
  margin: 2rem 0;

  ul {
    list-style-type: none;
    padding: 0;
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;

    li {
      display: flex;
      align-items: center;
      margin-bottom: 1rem;
    }

    img {
      border-radius: 8px;
      box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.2);
    }
  }
`;

const PlayerListWrapper = styled.div`
  margin: 2rem 0;

  .player-list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;

    button {
      margin-left: 1rem;
    }
  }

  ul {
    list-style-type: none;
    padding: 0;

    li {
      display: flex;
      align-items: center;
      margin-bottom: 1rem;

      img {
        margin-right: 1rem;
        border-radius: 50%;
      }
    }
  }
`;

export default AdminCreateGroups;
