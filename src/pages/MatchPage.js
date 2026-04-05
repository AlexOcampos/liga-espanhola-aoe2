import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import axios from "axios";
import { TfiClose } from "react-icons/tfi";
import {
  static_server,
  civs,
  maps,
  AW_PLAYER_A,
  AW_PLAYER_B,
  AW_BOTH_PLAYERS,
  AW_REMOVE,
  BO1T8Map,
} from "../utils/constants";

// Importaciones de dayjs y MUI X Date Pickers
import dayjs from "dayjs";
import "dayjs/locale/es"; // Importa la localización en español

import { StaticDateTimePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import { TfiCalendar, TfiInfoAlt } from "react-icons/tfi";
import {
  Loading,
  PlayerProfileCard,
  ImageWithFallback,
  StreamerMenu,
} from "../components";
import {
  api_v3_get_match_by_id,
  generic_map,
  generic_civ,
  api_v3_list_of_players_by_playerIds,
  gamesTemplate_PA3,
  gamesTemplate_BO5,
  gamesTemplate_BO1,
  getMapImage,
  api_v3_update_match_by_players,
  MATCH_STATUS_NOT_STARTED,
  MATCH_STATUS_PENDING_DATE,
  MATCH_STATUS_FINISHED,
  MATCH_STATUS_REVIEWED,
  getMatchStatusName,
  randomAvatar,
  api_v3_get_division_by_id,
  api_v3_update_match_by_admin,
  current_tournament,
  api_v3_get_tournament_details,
} from "../utils/constants";
import { useNavContext } from "../context/nav_context";

const MatchPage = () => {
  const { matchId } = useParams();

  const { user, accessToken } = useNavContext();
  const [match, setMatch] = useState();
  const [loadingMatch, setLoadingMatch] = useState(true);
  const [errorMatch, setErrorMatch] = useState(false);
  const [playerAid, setPlayerAid] = useState("");
  const [playerBid, setPlayerBid] = useState("");
  const [tournamentId, setTournamentId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [division, setDivision] = useState();
  const [divisionLoading, setDivisionLoading] = useState(true);
  const [divisionError, setDivisionError] = useState(false);
  const [playerA, setPlayerA] = useState("");
  const [playerB, setPlayerB] = useState("");

  // Tournament info
  const [tournament, setTournament] = useState({});
  const [tournamentDetails, setTournamentDetails] = useState(null);
  const [tournamentDetailsLoading, setTournamentDetailsLoading] =
    useState(true);
  const [tournamentDetailsError, setTournamentDetailsError] = useState(false);

  // Match info updatable
  const [matchDate, setMatchDate] = useState();
  const [showDateTimePicker, setShowDateTimePicker] = useState(true);
  const [mapDraft, setMapDraft] = useState("");
  const [civDraft, setCivDraft] = useState("");

  const [gameStep, setGameStep] = useState(0);
  const [showMapSelector, setShowMapSelector] = useState(false);
  const [showCivASelector, setShowCivASelector] = useState(false);
  const [showCivBSelector, setShowCivBSelector] = useState(false);
  const [civA, setCivA] = useState("");
  const [civB, setCivB] = useState("");
  const [map, setMap] = useState();
  const [winner, setWinner] = useState("");

  const [matchResultA, setMatchResultA] = useState(0);
  const [matchResultB, setMatchResultB] = useState(0);
  const [matchStatus, setMatchStatus] = useState();
  const [matchResultAWA, setMatchResultAWA] = useState("");
  const [matchResultAWB, setMatchResultAWB] = useState("");

  const [loadingPlayer, setLoadingPlayer] = useState(true);
  const [errorPlayer, setErrorPlayer] = useState(true);

  const [changesPending2Publish, setChangesPending2Publish] = useState(false);
  const [updatingMatch, setUpdatingMatch] = useState(false);
  const [errorUpdatingMatch, setErrorUpdatingMatch] = useState(false);
  const [updatedMatchOk, setUpdatedMatchOk] = useState(false);

  const [isPublic, setIsPublic] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (playerAid && playerBid && user) {
      if (
        playerAid === user.playerId ||
        playerBid === user.playerId ||
        user.isAdmin ||
        user.isModerator
      ) {
        setIsPublic(false);
      }

      if (user.isAdmin || user.isModerator) {
        setIsAdmin(true);
      }
    }
  }, [playerAid, playerBid, user]);

  useEffect(() => {
    const loadMatch = async () => {
      const url = api_v3_get_match_by_id(matchId);
      try {
        setLoadingMatch(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          var gamesTemplate = {};

          if (response.data.gamesFormat === "PA3") {
            //console.log("Using PA3 template");
            gamesTemplate = gamesTemplate_PA3;
          } else if (response.data.gamesFormat === "BO5") {
            console.log("Using BO5 template");
            gamesTemplate = gamesTemplate_BO5;
          } else if (response.data.gamesFormat === "BO1") {
            console.log("Using BO1 template");
            gamesTemplate = gamesTemplate_BO1;
          } else {
            console.log("formato de partida desconocido");
          }

          var temp = initializeGames(response.data.games, gamesTemplate);

          setCivA(temp[gameStep].gameCivA);
          setCivB(temp[gameStep].gameCivB);
          setMap(temp[gameStep].map);
          setWinner(temp[gameStep].gameWinner);

          setMatch({ ...response.data, games: [...temp] });
          setMatchResultA(response.data.playerAresult);
          setMatchResultB(response.data.playerBresult);
          setMatchResultAWA(response.data.playerAaw);
          setMatchResultAWB(response.data.playerBaw);
          setMatchStatus(response.data.status);
          setPlayerAid(response.data.playerAid);
          setPlayerBid(response.data.playerBid);
          setTournamentId(response.data.tournamentId);
          setDivisionId(response.data.divisionId);
          setMatchDate(response.data.matchDate);
          setShowDateTimePicker(!response.data.matchDate ? true : false);
          setMapDraft(response.data.mapDraft || "");
          setCivDraft(response.data.civDraft || "");
          setLoadingMatch(false);
          setErrorMatch(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setLoadingMatch(false);
          setErrorMatch(true);
          return false;
        }
      } catch (error) {
        setLoadingMatch(false);
        setErrorMatch(true);
        return false;
      }
    };

    loadMatch();
  }, [matchId]);

  useEffect(() => {
    const loadDivision = async () => {
      if (divisionId) {
        const url = api_v3_get_division_by_id(divisionId);
        try {
          setDivisionLoading(true);
          const response = await axios.get(url);
          if (response.status === 200) {
            setDivision(response.data);
            setDivisionLoading(false);
            setDivisionError(false);
            return true;
          } else {
            console.log(`(${response.status}) response: ${response.data}`);
            setDivisionLoading(false);
            setDivisionError(true);
            return false;
          }
        } catch (error) {
          setDivisionLoading(false);
          setDivisionError(true);
          return false;
        }
      }
    };

    loadDivision();
  }, [divisionId]);

  useEffect(() => {
    if (!match) {
      return;
    }

    if (
      match.gamesFormat === "PA3" &&
      matchResultA + matchResultB === 3 &&
      matchStatus !== MATCH_STATUS_REVIEWED
    ) {
      setMatchStatus(MATCH_STATUS_FINISHED);
      return;
    }
    if (
      match.gamesFormat === "BO5" &&
      (matchResultA === 3 || matchResultB === 3) &&
      matchStatus !== MATCH_STATUS_REVIEWED
    ) {
      setMatchStatus(MATCH_STATUS_FINISHED);
      return;
    }
    if (
      match.gamesFormat === "BO1" &&
      (matchResultA === 1 || matchResultB === 1) &&
      matchStatus !== MATCH_STATUS_REVIEWED
    ) {
      setMatchStatus(MATCH_STATUS_FINISHED);
      return;
    }

    if (matchDate && matchStatus === MATCH_STATUS_PENDING_DATE) {
      setMatchStatus(MATCH_STATUS_NOT_STARTED);
    }
  }, [match, matchResultA, matchResultB, matchDate, matchStatus]);

  useEffect(() => {
    const loadPlayer = async (
      playerId,
      setPlayer,
      setLoadingPlayer,
      setErrorPlayer
    ) => {
      const url = api_v3_list_of_players_by_playerIds(playerId);
      try {
        setLoadingPlayer(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          setPlayer(response.data[0]);
          setLoadingPlayer(false);
          setErrorPlayer(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setLoadingPlayer(false);
          setErrorPlayer(true);
          return false;
        }
      } catch (error) {
        setLoadingPlayer(false);
        setErrorPlayer(true);
        return false;
      }
    };
    if (playerAid && playerBid) {
      loadPlayer(playerAid, setPlayerA, setLoadingPlayer, setErrorPlayer);
      loadPlayer(playerBid, setPlayerB, setLoadingPlayer, setErrorPlayer);
    }
  }, [playerAid, playerBid]);

  useEffect(() => {
    if (match) {
      if (
        civA !== match.games[gameStep].gameCivA ||
        civB !== match.games[gameStep].gameCivB ||
        map !== match.games[gameStep].map ||
        winner !== match.games[gameStep].gameWinner ||
        mapDraft !== match.mapDraft ||
        civDraft !== match.civDraft ||
        matchDate !== match.matchDate
      ) {
        setChangesPending2Publish(true);
      }

      if (winner && match.games) {
        console.log("calculando marcador");
        console.log(winner);
        console.log(match.games);
        var gamesTemp = [...match.games];
        gamesTemp[gameStep] = {
          gameCivA: civA,
          gameCivB: civB,
          gameWinner: winner,
          map: map,
          sequence: gameStep + 1,
        };

        setMatchResultA(
          gamesTemp.filter((game) => game.gameWinner === playerAid).length
        );
        setMatchResultB(
          gamesTemp.filter((game) => game.gameWinner === playerBid).length
        );
      } /* else {
        console.log("no calculo marcador");
        console.log(winner);
        console.log(match.games);
      } */
    }
  }, [
    civA,
    civB,
    map,
    winner,
    mapDraft,
    civDraft,
    matchDate,
    match,
    gameStep,
    playerAid,
    playerBid,
  ]);

  useEffect(() => {
    let timer;
    if (updatedMatchOk) {
      // Espera 3 segundos antes de ejecutar la acción
      timer = setTimeout(() => {
        setUpdatedMatchOk(false);
      }, 3000); // 3000 milisegundos = 3 segundos
    }

    // Limpieza: cancelar el temporizador si el componente se desmonta
    // o si updatedMatchOk cambia antes de que pasen los 3 segundos.
    return () => clearTimeout(timer);
  }, [updatedMatchOk]);

  useEffect(() => {
    const loadTournamentDetails = async () => {
      try {
        setTournamentDetailsLoading(true);
        const url = api_v3_get_tournament_details(
          tournamentId || current_tournament
        );
        const response = await axios.get(url);

        if (response.status === 200) {
          setTournamentDetails(response.data);
          setTournamentDetailsLoading(false);
          setTournamentDetailsError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setTournamentDetailsLoading(false);
          setTournamentDetailsError(true);
          return false;
        }
      } catch (error) {
        console.error("Error loading tournament details:", error);
        setTournamentDetailsLoading(false);
        setTournamentDetailsError(true);
        return false;
      }
    };

    loadTournamentDetails();
  }, [tournamentId]);

  const updateMatch = async (matchDetail, isAdminOption) => {
    const url = isAdminOption
      ? api_v3_update_match_by_admin(matchId)
      : api_v3_update_match_by_players(matchId);
    try {
      setUpdatingMatch(true);
      setErrorUpdatingMatch(false);
      const access_token = accessToken || localStorage.getItem("access_token");
      if (!access_token) {
        console.error(
          "RegistrationsContext :: fetchRegistrations -> it's necessary to be logged in"
        );
        return false;
      }
      const config = {
        headers: { Authorization: `Bearer ${access_token}` },
      };
      console.log(`Updating game:`);
      console.log(matchDetail);
      const response = await axios.put(url, matchDetail, config);
      if (response.status === 200) {
        setUpdatedMatchOk(true);
        setUpdatingMatch(false);
        setErrorUpdatingMatch(false);
        setChangesPending2Publish(false);
        return true;
      } else {
        console.log(`(${response.status}) response: ${response.data}`);
        setUpdatingMatch(false);
        setErrorUpdatingMatch(true);
        return false;
      }
    } catch (error) {
      setUpdatingMatch(false);
      setErrorUpdatingMatch(true);
      return false;
    }
  };

  const publishMatch = async () => {
    let updatedMatch = updateMatchState();
    console.log("publishMatch");
    console.log(updatedMatch);
    await updateMatch(updatedMatch);
  };

  const initializeGames = (games, template) => {
    var toRet = [...template];

    if (!games) {
      return toRet;
    }

    for (var index = 0; index < toRet.length; index++) {
      for (const temp of games) {
        if (toRet[index].sequence === temp.sequence) {
          toRet[index].gameAoe2Id = temp.gameAoe2Id;
          toRet[index].gameWinner = temp.gameWinner;
          toRet[index].gameCivA = temp.gameCivA;
          toRet[index].gameCivB = temp.gameCivB;
          toRet[index].map = temp.map;
          toRet[index].gameRec = temp.gameRec;
          break;
        }
      }
    }
    return toRet;
  };

  const updateMatchState = () => {
    var preparedMatchDate = "";

    if (matchDate) {
      const dateObj = new Date(matchDate);
      preparedMatchDate = dateObj.toISOString();
    }

    var gamesTemp = [...match.games];
    gamesTemp[gameStep] = {
      gameCivA: civA,
      gameCivB: civB,
      gameWinner: winner,
      map: map,
      sequence: gameStep + 1,
    };

    var matchUpdated = {
      ...match,
      mapDraft: mapDraft,
      civDraft: civDraft,
      status: matchStatus,
      playerAresult: matchResultA,
      playerBresult: matchResultB,
      matchDate: preparedMatchDate,
      games: gamesTemp,
    };

    console.log(matchUpdated);

    setMatch({ ...matchUpdated });

    return { ...matchUpdated };
  };

  const updateGameStep = (newGameStep) => {
    updateMatchState();

    // game step
    setGameStep(newGameStep);

    // games data
    setCivA(match.games[newGameStep].gameCivA);
    setCivB(match.games[newGameStep].gameCivB);
    setMap(match.games[newGameStep].map);
    setWinner(match.games[newGameStep].gameWinner);
  };

  const civilizations = civs.sort((a, b) =>
    a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1
  );

  const selectMap = (mapValue) => {
    setMap(mapValue);
    setShowMapSelector(false);
  };

  const selectCivA = (civValue) => {
    setCivA(civValue);
    setShowCivASelector(false);
  };

  const selectCivB = (civValue) => {
    setCivB(civValue);
    setShowCivBSelector(false);
  };

  const onChangeDateTimePicker = (newDate) => {
    setMatchDate(newDate);
    setShowDateTimePicker(false);
  };

  const formatDate = (dateString) => {
    if (dateString) {
      const dateObj = new Date(dateString);
      if (!isNaN(dateObj)) {
        // Convertir la fecha/hora a la zona horaria de España
        const options = {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Europe/Madrid",
        };
        return dateObj.toLocaleDateString("es-ES", options);
      }
    }
    return "Pendiente de fecha";
  };

  const handlePublishUpdate = () => {
    setChangesPending2Publish(false);
    publishMatch();
  };

  const awOptionSelected = (option) => {
    if (option === AW_PLAYER_A) {
      setMatchResultAWA("AW");
      setMatchResultAWB("");
      setMatchResultA(3);
      setMatchResultB(0);
      setMatchStatus(MATCH_STATUS_REVIEWED);
      updateMatch(
        {
          ...match,
          playerAaw: "AW",
          playerBaw: "",
          playerAresult: 3,
          playerBresult: 0,
          status: MATCH_STATUS_REVIEWED,
        },
        true
      );
    }
    if (option === AW_PLAYER_B) {
      setMatchResultAWA("");
      setMatchResultAWB("AW");
      setMatchResultA(0);
      setMatchResultB(3);
      setMatchStatus(MATCH_STATUS_REVIEWED);
      updateMatch(
        {
          ...match,
          playerAaw: "",
          playerBaw: "AW",
          playerAresult: 0,
          playerBresult: 3,
          status: MATCH_STATUS_REVIEWED,
        },
        true
      );
    }
    if (option === AW_BOTH_PLAYERS) {
      setMatchResultAWA("AL");
      setMatchResultAWB("AL");
      setMatchResultA(0);
      setMatchResultB(0);
      setMatchStatus(MATCH_STATUS_REVIEWED);
      updateMatch(
        {
          ...match,
          playerAaw: "AL",
          playerBaw: "AL",
          playerAresult: 0,
          playerBresult: 0,
          status: MATCH_STATUS_REVIEWED,
        },
        true
      );
    }
    if (option === AW_REMOVE) {
      setMatchResultA(0);
      setMatchResultB(0);
      setMatchResultAWA("");
      setMatchResultAWB("");
      setMatchStatus(MATCH_STATUS_NOT_STARTED);

      updateMatch(
        {
          ...match,
          playerAaw: "",
          playerBaw: "",
          playerAresult: 0,
          playerBresult: 0,
          status: MATCH_STATUS_NOT_STARTED,
        },
        true
      );
    }
  };

  const deleteResults = () => {
    var tempGames = [...match.games];

    for (const temp of tempGames) {
      temp.gameWinner = null;
    }

    updateMatch({
      ...match,
      playerAresult: 0,
      playerBresult: 0,
      games: tempGames,
    });
  };

  const gameSelector = () => {
    // Determinar el número de juegos según el formato del partido
    var gamesCount = 0;

    if (match.gamesFormat === "PA3") {
      gamesCount = 3;
    }
    if (match.gamesFormat === "BO5") {
      gamesCount = 5;
    }
    if (match.gamesFormat === "BO1") {
      gamesCount = 1;
    }

    // Crear un array de elementos de juego
    const gameItems = [];
    for (let i = 0; i < gamesCount; i++) {
      gameItems.push(
        <div
          key={i}
          className={`game-item ${gameStep === i ? "game-item-selected" : ""}`}
          onClick={() => updateGameStep(i)}
        >
          <span className="game-number">Partida</span> {`${i + 1}`}
        </div>
      );
    }

    return <div className="game-selector">{gameItems}</div>;
  };

  if (loadingMatch || loadingPlayer) {
    return <Loading />;
  }

  if (errorMatch || loadingPlayer) {
    return <p>Error cargando la información del partido.</p>;
  }

  console.log(`Player A: ${match.playerAid}`);
  console.log(`Player B: ${match.playerBid}`);
  console.log(`User: ${user ? user.playerId : ""}`);
  return (
    <Wrapper>
      {updatingMatch ? (
        <Snackbar style={{ backgroundColor: "var(--clr-orange-dark)" }}>
          <Loading />
        </Snackbar>
      ) : (
        ""
      )}
      {errorUpdatingMatch ? (
        <Snackbar
          onClick={() => handlePublishUpdate()}
          style={{ backgroundColor: "var(--clr-red)" }}
        >
          Ha ocurrido un error al publicar el resultado. Haz click aquí para
          reintentarlo o contacta con la organización.
        </Snackbar>
      ) : (
        ""
      )}
      {updatedMatchOk ? (
        <Snackbar style={{ backgroundColor: "var(--clr-green-dark)" }}>
          Se han actualizado los resultados correctamente.
        </Snackbar>
      ) : (
        ""
      )}
      {!isPublic && changesPending2Publish && !updatingMatch ? (
        <Snackbar onClick={() => handlePublishUpdate()}>
          <h1 className="save-changes bounce">GUARDAR CAMBIOS</h1>
        </Snackbar>
      ) : (
        ""
      )}

      {!isPublic && showMapSelector && !tournamentDetailsLoading ? (
        <MapSelector>
          <div className="selector-container">
            <div
              className="close-icon"
              onClick={() => setShowMapSelector(false)}
            >
              <TfiClose />
            </div>
            <h3>Selecciona el mapa</h3>
            <div className="map-list">
              {tournamentDetails.maps.map((map) => (
                <div
                  className="map-item"
                  onClick={() => selectMap(map.mapName)}
                  key={`mapselector-mapId-${map.id}`}
                >
                  <img src={map.mapImage} alt={map.mapName} />
                  <span>{map.mapName}</span>
                </div>
              ))}
            </div>
          </div>
        </MapSelector>
      ) : (
        ""
      )}
      {!isPublic && showCivASelector ? (
        <CivSelector>
          <div className="selector-container">
            <div
              className="close-icon"
              onClick={() => setShowCivASelector(false)}
            >
              <TfiClose />
            </div>
            <h3>Selecciona la civilización</h3>
            <div className="civ-list">
              {civilizations.map((civ) => (
                <div
                  className="civ-item"
                  onClick={() => selectCivA(civ.name)}
                  key={`civselectorA-civId-${civ.id}`}
                >
                  <img
                    src={`${static_server}/civs/${civ.name.toLocaleLowerCase()}.png`}
                    alt={civ.name}
                  />
                  <span>{civ.name}</span>
                </div>
              ))}
            </div>
          </div>
        </CivSelector>
      ) : (
        ""
      )}
      {!isPublic && showCivBSelector ? (
        <CivSelector>
          <div className="selector-container">
            <div
              className="close-icon"
              onClick={() => setShowCivBSelector(false)}
            >
              <TfiClose />
            </div>
            <h3>Selecciona la civilización</h3>
            <div className="civ-list">
              {civs.map((civ) => (
                <div
                  className="civ-item"
                  onClick={() => selectCivB(civ.name)}
                  key={`civselectorB-civId-${civ.id}`}
                >
                  <img
                    src={`${static_server}/civs/${civ.name.toLocaleLowerCase()}.png`}
                    alt={civ.name}
                  />
                  <span>{civ.name}</span>
                </div>
              ))}
            </div>
          </div>
        </CivSelector>
      ) : (
        ""
      )}

      <ColumnLeft>
        <WidgetHeader className="glass-card" style={{ background: "transparent", borderColor: "rgba(255,255,255,0.1)" }}>
          <Row style={{ border: "none" }}>
            <div className={`status ${matchStatus.toLowerCase()}`}>
              {getMatchStatusName(matchStatus)}
            </div>
          </Row>
          <Row>
            <div className="info-match">
              <div className="summary-column-left">
                {match.phase === "PLAYOFF" ? (
                  <h2 className="gradient-text">Playoff {match.playoffType}</h2>
                ) : (
                  ""
                )}
                {match.phase === "REGULAR_LEAGUE" ? (
                  <h2 className="gradient-text">Jornada {match.leagueDay}</h2>
                ) : (
                  ""
                )}
                <span className="gradient-text" style={{ fontSize: "1.2rem" }}>
                  <b>{playerA.username}</b> vs <b>{playerB.username}</b>
                </span>
              </div>
              <div className="summary-column-right">
                {divisionLoading ? <Loading /> : ""}
                {!divisionLoading && !divisionError && division ? (
                  <Link
                    to={`/division/${match.divisionId}/group/${match.groupId}`}
                  >
                    <img src={division.image} alt={division.name} />
                  </Link>
                ) : (
                  ""
                )}
                <Link
                  to={`/division/${match.divisionId}/group/${match.groupId}`}
                >
                  <span>{match.groupName}</span>
                </Link>
              </div>
            </div>
          </Row>
          <Row style={{ border: "none" }}>
            <div className="result-info">
              <PlayerIcon className="glass-card" key={playerA.playerId} style={{ border: "none", background: "rgba(0,0,0,0.3)" }}>
                <ImageWithFallback
                  src={playerA.discordAvatarURL || randomAvatar()}
                  alt={playerA.username}
                  fallbackSrc={randomAvatar()}
                />
              </PlayerIcon>
              <div className="result">
                <span style={{ fontSize: "0.8rem" }}>{matchResultAWA}</span>{" "}
                {matchResultA} : {matchResultB}{" "}
                <span style={{ fontSize: "0.8rem" }}>{matchResultAWB}</span>
              </div>
              <PlayerIcon className="glass-card" key={playerB.playerId} style={{ border: "none", background: "rgba(0,0,0,0.3)" }}>
                <ImageWithFallback
                  src={playerB.discordAvatarURL || randomAvatar()}
                  alt={playerB.username}
                  fallbackSrc={randomAvatar()}
                />
              </PlayerIcon>
            </div>
          </Row>
        </WidgetHeader>
        <PlayerProfileCard
          key={`player-card-${playerAid}`}
          playerId={playerAid}
          tournamentId={tournamentId}
          player={playerA}
          loadingPlayer={loadingPlayer}
          errorPlayer={errorPlayer}
        />
        <PlayerProfileCard
          key={`player-card-${playerBid}`}
          playerId={playerBid}
          tournamentId={tournamentId}
          player={playerB}
          loadingPlayer={loadingPlayer}
          errorPlayer={errorPlayer}
        />
      </ColumnLeft>
      <ColumnRight className="glass-card" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
        <StreamerMenu
          matchId={matchId}
          tournamentId={tournamentId}
          isAdmin={isAdmin}
        />
        {isAdmin ? (
          <AdminOptions className="glass-card" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
            <h4 className="gradient-text">Opciones de Admin</h4>
            <div className="match-status">
              <h5>Estado de la partida</h5>
              <p>Actual: {matchStatus}</p>
              <button
                className="btn-premium"
                onClick={() =>
                  updateMatch({
                    ...match,
                    status: MATCH_STATUS_REVIEWED,
                  })
                }
              >
                Marcar como REVISADO
              </button>
              <i>
                El estado REVISADO supone que el admin ha realizado una revisión
                y está toda la información de la partida bien cubierta. Desde
                ese momento la partida ya no podrá ser editada por los jugadores
                y en caso de error solo un admin podrá modificarla.
              </i>
            </div>

            <div className="aw-options">
              <h5>Admin Wins</h5>
              <div
                className={`aw-selector ${
                  match.playerAaw === "AW" ? "aw-selected" : ""
                }`}
                onClick={() => awOptionSelected(AW_PLAYER_A)}
              >
                AW para {playerA.username}
              </div>
              <div
                className={`aw-selector ${
                  match.playerBaw === "AW" ? "aw-selected" : ""
                }`}
                onClick={() => awOptionSelected(AW_PLAYER_B)}
              >
                AW para {playerB.username}
              </div>
              <div
                className={`aw-selector ${
                  match.playerAaw === "AL" && match.playerBaw === "AL"
                    ? "aw-selected"
                    : ""
                }`}
                onClick={() => awOptionSelected(AW_BOTH_PLAYERS)}
              >
                AL ambos jugadores
              </div>
              <div
                className={`aw-selector`}
                onClick={() => awOptionSelected(AW_REMOVE)}
              >
                <span role="img" aria-label="tache">
                  ❌
                </span>{" "}
                Borrar AWs y dejar pendiente
              </div>
              <div className={`aw-selector`} onClick={() => deleteResults()}>
                <span role="img" aria-label="tache">
                  ❌
                </span>{" "}
                Borrar resultado y dejar pendiente
              </div>
            </div>
          </AdminOptions>
        ) : (
          ""
        )}
        <Row style={{ border: "none" }}>
          <Column>
            <h2 className="gradient-text">Fecha</h2>
            {!showDateTimePicker ? (
              <div className="date-selector">
                <TfiCalendar />
                <span onClick={() => setShowDateTimePicker(true)}>
                  {formatDate(matchDate)}
                </span>
              </div>
            ) : (
              <div className="date-selector">
                <TfiCalendar />
                <span>Pendiente fecha</span>
              </div>
            )}
            {!isPublic && showDateTimePicker ? (
              <LocalizationProvider
                dateAdapter={AdapterDayjs}
                adapterLocale="es"
              >
                <StaticDateTimePicker
                  ampm={false}
                  defaultValue={dayjs()}
                  value={
                    matchDate && dayjs(matchDate).isValid()
                      ? dayjs(matchDate)
                      : null
                  }
                  onChange={(newValue) => onChangeDateTimePicker(newValue)}
                  slotProps={{
                    calendar: {
                      firstDayOfWeek: 1, // La semana comienza en lunes
                    },
                  }}
                />
              </LocalizationProvider>
            ) : (
              ""
            )}
            {!isPublic ? (
              <div className="date-info">
                <TfiInfoAlt />
                <span>
                  Desde que se anuncie la partida tenéis que poneros de acuerdo
                  cuando jugar y publicar la fecha aquí. Si hay cualquier
                  problema, por favor contacta con el admin de tu división.
                </span>
              </div>
            ) : (
              ""
            )}
          </Column>
        </Row>
        {!isPublic && !tournamentDetailsLoading ? (
          <Row style={{ border: "none" }}>
            <Column>
              <h2 className="gradient-text">Antes de empezar</h2>
              {match.gamesFormat !== "BO1" ? (
                <div className="draft-form">
                  <a
                    target="_black"
                    href={
                      match.gamesFormat === "PA3"
                        ? tournamentDetails.drafts.draft_PA3.mapLink
                        : tournamentDetails.drafts.draft_BO5.mapLink
                    }
                  >
                    <img
                      src="https://www.aoe2cm.net/images/aoe2cm2.png"
                      alt="draft icon"
                      className="draft-icon"
                    />
                  </a>
                  <span>Draft mapas:</span>
                  <input
                    type="text"
                    className="input-medium"
                    placeholder="link draft mapas"
                    value={mapDraft}
                    onChange={(event) => setMapDraft(event.target.value)}
                  />
                </div>
              ) : (
                ""
              )}
              {match.gamesFormat !== "BO1" ? (
                <div className="draft-form">
                  <a
                    target="_black"
                    href={
                      match.gamesFormat === "PA3"
                        ? tournamentDetails.drafts.draft_PA3.civLink
                        : tournamentDetails.drafts.draft_BO5.civLink
                    }
                  >
                    <img
                      src="https://www.aoe2cm.net/images/aoe2cm2.png"
                      alt="draft icon"
                      className="draft-icon"
                    />
                  </a>
                  <span>Draft civis:</span>
                  <input
                    type="text"
                    className="input-medium"
                    placeholder="link draft civis"
                    value={civDraft}
                    onChange={(event) => setCivDraft(event.target.value)}
                  />
                </div>
              ) : (
                ""
              )}
              {match.gamesFormat !== "BO1" ? (
                <div className="draft-info">
                  <TfiInfoAlt />
                  <div>
                    <p>Antes de comenzar a jugar debéis:</p>
                    <p>
                      {" "}
                      - 1º draft de mapas (Anfitrión: {playerA.username} |
                      Invitado: {playerB.username})
                    </p>
                    <p>
                      {" "}
                      - 2º draft de civis (Anfitrión: {playerA.username} |
                      Invitado: {playerB.username})
                    </p>
                  </div>
                </div>
              ) : (
                ""
              )}
              {match.gamesFormat === "BO1" ? (
                <div>
                  <p>
                    No hay draft de mapas. Se juega el mapa decidido por la
                    organización: {BO1T8Map}
                  </p>
                  <p>
                    Tampoco hay draft de civis. Se juega la civilización que
                    queráis (free pick incluido "random" y "espejo")
                  </p>
                </div>
              ) : (
                ""
              )}
            </Column>
          </Row>
        ) : (
          <Row>
            <Column>
              <div className="draft-form">
                <img
                  src="https://www.aoe2cm.net/images/aoe2cm2.png"
                  alt="draft icon"
                  className="draft-icon"
                />
                {mapDraft ? (
                  <a target="_black" href={mapDraft}>
                    Draft mapas
                  </a>
                ) : (
                  <span>Draft de mapas pendiente</span>
                )}
              </div>
              <div className="draft-form">
                <img
                  src="https://www.aoe2cm.net/images/aoe2cm2.png"
                  alt="draft icon"
                  className="draft-icon"
                />
                {civDraft ? (
                  <a target="_black" href={civDraft}>
                    Draft civis
                  </a>
                ) : (
                  <span>Draft de civis pendiente</span>
                )}
              </div>
            </Column>
          </Row>
        )}
        <Row>
          <Column>
            <h2>A jugar!</h2>
            <Row>
              <PlayInfo>
                <div className="play-column-left">
                  <p>
                    Sistema de competición: <b>{match.gamesFormat}</b>{" "}
                    {match.gamesFormat === "PA3"
                      ? "(se juegan las 3 partidas)"
                      : ""}
                    {match.gamesFormat === "BO5"
                      ? "(se juega al mejor de 5)"
                      : ""}
                    {match.gamesFormat === "BO1"
                      ? "(se juega una sola partida)"
                      : ""}
                  </p>
                  <p>{"  "}</p>
                  {match.gamesFormat !== "BO1" ? (
                    <p>Orden de juego de las partidas:</p>
                  ) : (
                    ""
                  )}
                  {match.gamesFormat === "PA3" ? (
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">1</div> Mapa neutral
                      </div>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">2</div> Perdedor elige
                        siguiente mapa
                      </div>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">3</div> Último mapa que queda
                      </div>
                    </div>
                  ) : (
                    ""
                  )}
                  {match.gamesFormat === "BO5" ? (
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">1</div> HM de{" "}
                        {playerA.username}
                      </div>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">2</div> HM de{" "}
                        {playerB.username}
                      </div>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">3</div> Mapa neutral
                      </div>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">4</div> HM del que vaya
                        perdiendo
                      </div>
                      <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                        <div className="game-no">5</div> HM restante
                      </div>
                    </div>
                  ) : (
                    ""
                  )}
                  {/* <div className="faq">F.A.Q.</div> */}
                </div>
                {!isPublic ? (
                  <div className="play-column-right">
                    <p>Temas a tener en cuenta:</p>
                    <p>{"> "}Poned la partida PÚBLICA</p>
                    <p>
                      {"> "}Uníos a un canal de voz de la liga. Es OBLIGATORIO.
                    </p>
                  </div>
                ) : (
                  ""
                )}
              </PlayInfo>
            </Row>
          </Column>
        </Row>
        <Row>
          <ResultsForm>
            <h2>{!isPublic ? "Publicar Resultados" : "Resultados"}</h2>
            <div className="games-form">
              <div className="result-games">{gameSelector()}</div>
              <div className="map-and-civs">
                <div className="civ" onClick={() => setShowCivASelector(true)}>
                  <img
                    src={
                      civA
                        ? `${static_server}/civs/${civA.toLocaleLowerCase()}.png`
                        : generic_civ
                    }
                    alt={civA}
                  />
                  <span>{civA}</span>
                </div>
                <div className="map" onClick={() => setShowMapSelector(true)}>
                  <img
                    src={
                      map && getMapImage(map, maps)
                        ? getMapImage(map, maps)
                        : generic_map
                    }
                    alt={map || ""}
                  />
                  <span>{map && map !== "cm_generic" ? map : ""}</span>
                </div>
                <div className="civ" onClick={() => setShowCivBSelector(true)}>
                  <img
                    src={
                      civB
                        ? `${static_server}/civs/${civB.toLocaleLowerCase()}.png`
                        : generic_civ
                    }
                    alt={civB}
                  />
                  <span>{civB}</span>
                </div>
              </div>
              <div className="winner-selector-form">
                <p>¿Quién ha ganado?</p>
                {!isPublic ? (
                  <div className="winner-selector">
                    <div
                      className={`winner-item ${
                        winner === playerAid ? "winner-item-selected" : ""
                      }`}
                      onClick={() => setWinner(playerAid)}
                    >
                      {playerA.username}
                    </div>
                    <div
                      className={`winner-item ${
                        winner === playerBid ? "winner-item-selected" : ""
                      }`}
                      onClick={() => setWinner(playerBid)}
                    >
                      {playerB.username}
                    </div>
                  </div>
                ) : (
                  <div className="winner-selector">
                    <div
                      className={`winner-item ${
                        winner === playerAid ? "winner-item-selected" : ""
                      }`}
                      style={{ cursor: "auto" }}
                    >
                      {playerA.username}
                    </div>
                    <div
                      className={`winner-item ${
                        winner === playerBid ? "winner-item-selected" : ""
                      }`}
                      style={{ cursor: "auto" }}
                    >
                      {playerB.username}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ResultsForm>
        </Row>
        {!isPublic ? (
          <Row>
            <Info>
              <h3>Publicar las recs</h3>
              <p>
                Recuerda que hay que publicar las recs de las partidas en el
                canal de discord{" "}
                {division ? (
                  <span style={{ color: "var(--clr-yellow-dark)" }}>
                    #{division.name.replace(" ", "-").toLowerCase()}-recs
                  </span>
                ) : (
                  ""
                )}
              </p>
            </Info>
          </Row>
        ) : (
          ""
        )}
      </ColumnRight>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: space-evenly;
  margin-bottom: 6rem;

  .status {
    color: var(--clr-black);
    width: 10rem;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-radius: 10px;
  }

  .pending_date {
    background-color: var(--clr-red);
    color: var(--clr-white);
  }
  .not_started {
    background-color: var(--clr-primary-light-2);
    color: var(--clr-black);
  }
  .not-started {
    background-color: var(--clr-orange-dark);
    color: var(--clr-white);
  }
  .finished {
    background-color: var(--clr-green-light);
    color: var(--clr-black);
  }

  .reviewed {
    background-color: var(--clr-dark-violet);
    color: var(--clr-white);
  }

  .info-match {
    margin-top: 1rem;
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    margin-bottom: 1rem;
  }
  .summary-column-left {
    display: flex;
    flex-direction: column;

    h2 {
      font-size: 1.5rem;
    }
    h3 {
      font-size: 0.8rem;
    }
  }

  .summary-column-right {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    img {
      width: 3rem;
    }
  }

  .result-info {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .result {
    font-size: 2.5rem;
  }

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

  @media (max-width: 1100px) {
    flex-wrap: wrap;
  }
`;

const ColumnLeft = styled.div`
  width: 32vw;
  @media (max-width: 1100px) {
    width: 90%;
    padding: 0.5rem;
  }
`;
const ColumnRight = styled.div`
  border: 1px solid var(--clr-violet);
  width: 60vw;
  padding: 2rem;
  border-radius: 20px;
  margin-bottom: 1rem;

  h2 {
    font-size: 1.5rem;
  }

  .date-selector {
    display: flex;
    flex-direction: row;
    justify-content: left;
    align-items: center;

    span {
      margin-left: 1rem;
      cursor: pointer;
    }
    span:hover {
      color: var(--clr-red-dark);
    }
  }
  .date-info {
    margin-top: 1rem;
    font-size: 0.8rem;
    font-style: italic;

    span {
      margin-left: 0.5rem;
    }
  }

  .draft-form {
    display: flex;
    flex-direction: row;
    justify-content: left;
    align-items: center;
    margin-bottom: 1rem;
    img {
      width: 2rem;
      margin-right: 0.5rem;
    }
    span {
      margin-right: 0.5rem;
      width: 14rem;
    }
  }

  .draft-info {
    display: flex;
    margin-top: 1rem;
    font-size: 0.8rem;
    font-style: italic;

    p {
      margin: 0;
    }

    div {
      margin-left: 0.5rem;
    }
  }

  .play-column-left {
    width: 65%;
  }
  .play-column-right {
    width: 35%;
    background-color: var(--clr-red);
    padding: 1rem;
  }
  .game-no {
    margin-right: 0.5rem;
    width: 1.5rem;
    height: 1.5rem;
    justify-content: center;
    align-items: center;
    border-radius: 100%;
    text-align: center;
    display: flex;
    color: var(--clr-grey-1);
    background-color: var(--clr-violet);
  }

  @media (max-width: 1100px) {
    width: 90%;

    padding: 0.5rem;
  }
`;
const WidgetHeader = styled.div`
  border: 1px solid var(--clr-violet);
  border-radius: 20px;
  padding: 1rem;
  margin-bottom: 2rem;
  background-color: var(--clr-violet);
`;

const PlayerIcon = styled.div`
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

const Row = styled.div`
  border: 1px solid var(--clr-green);
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 4rem;
`;

const PlayInfo = styled.div`
  display: flex;

  @media (max-width: 400px) {
    flex-direction: column;
    flex-wrap: wrap;
    .play-column-left {
      width: 100%;
    }
    .play-column-right {
      width: 100%;
    }
  }
`;

const ResultsForm = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 4rem;

  .games-form {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.2);
  }

  .game-selector {
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;
    padding-left: 2rem;
    padding-right: 2rem;
  }

  .game-item {
    width: 6rem;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 1rem;
    cursor: pointer;
  }

  .game-item:hover {
    font-weight: bold;
    border-bottom: 1px solid var(--clr-violet);
  }

  .game-item-selected {
    border-bottom: 1px solid var(--clr-violet);
  }

  .map-and-civs {
    margin-top: 2rem;
    margin-bottom: 2rem;
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;
    align-items: center;
  }

  .civ {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    img {
      width: 4rem;
      margin-bottom: 0.5rem;
    }

    :hover {
      filter: grayscale(100%);
    }
  }

  .map {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    img {
      width: 8rem;
      margin-bottom: 0.5rem;
      max-height: 4rem;
    }

    :hover {
      filter: grayscale(100%);
    }
  }

  .winner-selector-form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    padding-left: 2rem;
    padding-right: 2rem;
  }
  .winner-selector {
    display: flex;
    width: 100%;
    flex-direction: row;
    justify-content: space-evenly;
    align-items: center;
    padding-left: 2rem;
    padding-right: 2rem;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
  }
  .winner-item {
    width: 40%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 0.3rem;
    padding-top: 0.3rem;
    margin-bottom: 0.3rem;
    margin-top: 0.3rem;
    cursor: pointer;
  }
  .winner-item:hover {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
  .winner-item-selected {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-grey-e);
  }
  @media (max-width: 550px) {
    .game-number {
      font-size: 10px;
    }
    .games-form {
      padding: 0.5rem;
    }
    .game-selector {
      padding-left: 0;
      padding-right: 0;
    }
    .map-and-civs {
      flex-direction: column;
      > * {
        margin-top: 0.2rem;
        margin-bottom: 0.2rem;
      }
    }
    .winner-selector {
      flex-direction: column;
      padding-left: 0;
      padding-right: 0;
      width: 100%;
    }
    .winner-item {
      width: 100%;
    }
  }
`;

const Info = styled.div`
  background-color: var(--clr-primary);
  padding: 1rem;
`;

const MapSelector = styled.div`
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
const CivSelector = styled.div`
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
    overflow: auto;

    .civ-list {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      height: 80%;
    }

    .civ-item {
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 2rem;
      -webkit-filter: grayscale(100%);
      filter: grayscale(100%);

      img {
        width: 6rem;
      }
      span {
        color: var(--clr-black);
      }
    }
    .civ-item:hover {
      -webkit-filter: grayscale(0);
      filter: grayscale(0);
    }
  }
`;

const Snackbar = styled.div`
  background-color: var(--clr-dark-violet);
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  border-top: 1px solid var(--clr-grey-2);
  padding-left: 1rem;
  padding-right: 1rem;
  padding-top: 1rem;
  padding-bottom: 1rem;
  box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  text-align: center;
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;

  &:hover {
    background-color: var(--clr-dark-violet-2);
    box-shadow: 0 -4px 8px rgba(0, 0, 0, 0.2);
  }

  .save-changes {
    font-size: 2rem;
    margin: 0;
  }
`;

const AdminOptions = styled.div`
  background-color: var(--clr-dark-violet);
  padding: 1rem;
  margin-bottom: 2rem;

  .aw-options {
    border: 1px solid var(--clr-grey-1);
    border-style: dashed solid;
    padding: 0.7rem;
  }

  .aw-selector {
    margin: 1.4rem;
    border: solid 1px var(--clr-grey-1);
    padding: 0.6rem;
    color: var(--clr-grey-1);
    cursor: pointer;
  }

  .aw-selector:hover {
    background-color: var(--clr-grey-1);
    color: var(--clr-black);
  }

  .aw-selected {
    background-color: var(--clr-grey-1);
    color: var(--clr-black);
  }
  .match-status {
    border: 1px solid var(--clr-grey-1);
    border-style: dashed solid;
    padding: 0.7rem;
    margin-bottom: 1.4rem;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;

    .btn {
      margin: 0.4rem;
    }
  }
`;

export default MatchPage;
