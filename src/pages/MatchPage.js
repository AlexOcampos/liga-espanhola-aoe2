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
import "dayjs/locale/es";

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
  const [tournamentDetails, setTournamentDetails] = useState(null);
  const [tournamentDetailsLoading, setTournamentDetailsLoading] =
    useState(true);
  const [, setTournamentDetailsError] = useState(false);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      }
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
      timer = setTimeout(() => {
        setUpdatedMatchOk(false);
      }, 3000);
    }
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

    const gameDataChanged =
      civA !== match.games[gameStep].gameCivA ||
      civB !== match.games[gameStep].gameCivB ||
      map !== match.games[gameStep].map ||
      winner !== match.games[gameStep].gameWinner;

    var matchUpdated = {
      ...match,
      mapDraft: mapDraft,
      civDraft: civDraft,
      status: matchStatus,
      playerAresult: matchResultA,
      playerBresult: matchResultB,
      matchDate: preparedMatchDate,
    };

    if (gameDataChanged) {
      var gamesTemp = [...match.games];
      gamesTemp[gameStep] = {
        gameCivA: civA,
        gameCivB: civB,
        gameWinner: winner,
        map: map,
        sequence: gameStep + 1,
      };
      matchUpdated.games = gamesTemp;
    }

    console.log(matchUpdated);

    setMatch({ ...matchUpdated });

    return { ...matchUpdated };
  };

  const updateGameStep = (newGameStep) => {
    updateMatchState();

    setGameStep(newGameStep);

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

  const onAcceptDateTimePicker = (newDate) => {
    setMatchDate(newDate);
    setShowDateTimePicker(false);
  };

  const getMapImageUrl = (mapName) => {
    if (tournamentDetails && tournamentDetails.maps) {
      const found = tournamentDetails.maps.find(
        (m) => m.mapName === mapName || m.name === mapName
      );
      if (found) return found.mapImage || found.image;
    }
    return getMapImage(mapName, maps);
  };

  const formatDate = (dateString) => {
    if (dateString) {
      const dateObj = new Date(dateString);
      if (!isNaN(dateObj)) {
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

    const gameItems = [];
    for (let i = 0; i < gamesCount; i++) {
      gameItems.push(
        <GameTab
          key={i}
          $active={gameStep === i}
          onClick={() => updateGameStep(i)}
        >
          <GameTabLabel>Partida</GameTabLabel> {i + 1}
        </GameTab>
      );
    }

    return <GameTabs>{gameItems}</GameTabs>;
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
    <Page>
      {updatingMatch ? (
        <Snackbar style={{ background: "rgba(82,0,255,0.85)" }}>
          <Loading />
        </Snackbar>
      ) : null}
      {errorUpdatingMatch ? (
        <Snackbar
          onClick={() => handlePublishUpdate()}
          style={{ background: "rgba(255,59,59,0.85)" }}
        >
          Error al publicar. Click para reintentar.
        </Snackbar>
      ) : null}
      {updatedMatchOk ? (
        <Snackbar style={{ background: "rgba(60,255,208,0.85)" }}>
          <SnackbarText style={{ color: "#000" }}>
            Resultados actualizados correctamente.
          </SnackbarText>
        </Snackbar>
      ) : null}
      {!isPublic && changesPending2Publish && !updatingMatch ? (
        <SaveSnackbar onClick={() => handlePublishUpdate()}>
          <SaveText className="bounce">Guardar cambios</SaveText>
        </SaveSnackbar>
      ) : null}

      {!isPublic && showMapSelector && !tournamentDetailsLoading ? (
        <Overlay>
          <OverlayInner>
            <OverlayHeader>
              <OverlayTitle>Selecciona el mapa</OverlayTitle>
              <CloseBtn onClick={() => setShowMapSelector(false)}>
                <TfiClose />
              </CloseBtn>
            </OverlayHeader>
            <OverlayGrid>
              {tournamentDetails.maps.map((map) => (
                <OverlayItem
                  key={`map-${map.id}`}
                  onClick={() => selectMap(map.mapName)}
                >
                  <OverlayImg src={map.mapImage} alt={map.mapName} />
                  <OverlayLabel>{map.mapName}</OverlayLabel>
                </OverlayItem>
              ))}
            </OverlayGrid>
          </OverlayInner>
        </Overlay>
      ) : null}
      {!isPublic && showCivASelector ? (
        <Overlay>
          <OverlayInner>
            <OverlayHeader>
              <OverlayTitle>Civilización A</OverlayTitle>
              <CloseBtn onClick={() => setShowCivASelector(false)}>
                <TfiClose />
              </CloseBtn>
            </OverlayHeader>
            <OverlayGrid>
              {civilizations.map((civ) => (
                <OverlayItem
                  key={`civA-${civ.id}`}
                  onClick={() => selectCivA(civ.name)}
                >
                  <OverlayImg
                    src={`${static_server}/civs/${civ.name.toLocaleLowerCase()}.png`}
                    alt={civ.name}
                  />
                  <OverlayLabel>{civ.name}</OverlayLabel>
                </OverlayItem>
              ))}
            </OverlayGrid>
          </OverlayInner>
        </Overlay>
      ) : null}
      {!isPublic && showCivBSelector ? (
        <Overlay>
          <OverlayInner>
            <OverlayHeader>
              <OverlayTitle>Civilización B</OverlayTitle>
              <CloseBtn onClick={() => setShowCivBSelector(false)}>
                <TfiClose />
              </CloseBtn>
            </OverlayHeader>
            <OverlayGrid>
              {civs.map((civ) => (
                <OverlayItem
                  key={`civB-${civ.id}`}
                  onClick={() => selectCivB(civ.name)}
                >
                  <OverlayImg
                    src={`${static_server}/civs/${civ.name.toLocaleLowerCase()}.png`}
                    alt={civ.name}
                  />
                  <OverlayLabel>{civ.name}</OverlayLabel>
                </OverlayItem>
              ))}
            </OverlayGrid>
          </OverlayInner>
        </Overlay>
      ) : null}

      <ColumnLeft>
        <MatchHeaderCard>
          <StatusRow>
            <StatusPill $status={matchStatus.toLowerCase()}>
              {getMatchStatusName(matchStatus)}
            </StatusPill>
          </StatusRow>

          {match.phase === "PLAYOFF" ? (
            <PhaseLabel>Playoff {match.playoffType}</PhaseLabel>
          ) : null}
          {match.phase === "REGULAR_LEAGUE" ? (
            <PhaseLabel>Jornada {match.leagueDay}</PhaseLabel>
          ) : null}

          <VSMain>
            <PlayerMini>
              <PlayerMiniAvatar>
                <ImageWithFallback
                  src={playerA.discordAvatarURL || randomAvatar()}
                  alt={playerA.username}
                  fallbackSrc={randomAvatar()}
                />
              </PlayerMiniAvatar>
              <PlayerMiniName>{playerA.username}</PlayerMiniName>
            </PlayerMini>
            <VSBox>
              <VSResult>
                <AWTag>{matchResultAWA}</AWTag>
                {matchResultA} : {matchResultB}
                <AWTag>{matchResultAWB}</AWTag>
              </VSResult>
            </VSBox>
            <PlayerMini>
              <PlayerMiniAvatar>
                <ImageWithFallback
                  src={playerB.discordAvatarURL || randomAvatar()}
                  alt={playerB.username}
                  fallbackSrc={randomAvatar()}
                />
              </PlayerMiniAvatar>
              <PlayerMiniName>{playerB.username}</PlayerMiniName>
            </PlayerMini>
          </VSMain>

          {!divisionLoading && !divisionError && division ? (
            <DivisionBadge to={`/division/${match.divisionId}/group/${match.groupId}`}>
              <DivisionImg src={division.image} alt={division.name} />
              <DivisionName>{division.name} — {match.groupName}</DivisionName>
            </DivisionBadge>
          ) : null}
        </MatchHeaderCard>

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

      <ColumnRight>
        <StreamerMenu
          matchId={matchId}
          tournamentId={tournamentId}
          isAdmin={isAdmin}
        />

        {isAdmin ? (
          <AdminSection>
            <SectionHeader>ADMIN</SectionHeader>
            <AdminBlock>
              <AdminBlockLabel>Estado de la partida</AdminBlockLabel>
              <AdminStatusText>Actual: {matchStatus}</AdminStatusText>
              <AdminBtn onClick={() =>
                  updateMatch({
                    ...match,
                    status: MATCH_STATUS_REVIEWED,
                  })
                }>
                Marcar como REVISADO
              </AdminBtn>
              <AdminHint>
                El estado REVISADO supone que el admin ha realizado una revisión
                y está toda la información de la partida bien cubierta. Desde
                ese momento la partida ya no podrá ser editada por los jugadores
                y en caso de error solo un admin podrá modificarla.
              </AdminHint>
            </AdminBlock>
            <AdminBlock>
              <AdminBlockLabel>Admin Wins</AdminBlockLabel>
              <AwGrid>
                <AwPill
                  $active={match.playerAaw === "AW"}
                  onClick={() => awOptionSelected(AW_PLAYER_A)}
                >
                  AW para {playerA.username}
                </AwPill>
                <AwPill
                  $active={match.playerBaw === "AW"}
                  onClick={() => awOptionSelected(AW_PLAYER_B)}
                >
                  AW para {playerB.username}
                </AwPill>
                <AwPill
                  $active={match.playerAaw === "AL" && match.playerBaw === "AL"}
                  onClick={() => awOptionSelected(AW_BOTH_PLAYERS)}
                >
                  AL ambos jugadores
                </AwPill>
                <AwPill $danger onClick={() => awOptionSelected(AW_REMOVE)}>
                  Borrar AWs
                </AwPill>
                <AwPill $danger onClick={() => deleteResults()}>
                  Borrar resultado
                </AwPill>
              </AwGrid>
            </AdminBlock>
          </AdminSection>
        ) : null}

        <SectionCard>
          <SectionHeader>FECHA</SectionHeader>
          <DateRow>
            <TfiCalendar />
            {!showDateTimePicker ? (
              <DateText onClick={() => setShowDateTimePicker(true)}>
                {formatDate(matchDate)}
              </DateText>
            ) : (
              <DateText>Pendiente fecha</DateText>
            )}
          </DateRow>
          {!isPublic && showDateTimePicker ? (
            <DatePickerWrap>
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
                  onAccept={(newValue) => onAcceptDateTimePicker(newValue)}
                  slotProps={{
                    calendar: {
                      firstDayOfWeek: 1,
                    },
                    actionBar: {
                      actions: ['accept'],
                    },
                  }}
                  sx={{
                    ".MuiPaper-root": {
                      background: "#1a1a1a",
                      color: "#e9e9e9",
                    },
                    ".MuiToolbar-root": {
                      color: "#3cffd0",
                    },
                    ".MuiClock-pin": {
                      background: "#3cffd0",
                    },
                    ".MuiClockPointer-root": {
                      background: "#3cffd0",
                    },
                    ".MuiClockPointer-thumb": {
                      border: "2px solid #3cffd0",
                    },
                    ".Mui-selected": {
                      background: "#3cffd0 !important",
                      color: "#000 !important",
                    },
                    ".MuiDayCalendar-weekDayLabel": {
                      color: "#949494",
                    },
                    ".MuiPickersCalendarHeader-label": {
                      color: "#e9e9e9",
                    },
                    ".MuiSvgIcon-root": {
                      color: "#949494",
                    },
                  }}
                />
              </LocalizationProvider>
            </DatePickerWrap>
          ) : null}
          {!isPublic ? (
            <InfoNote>
              <TfiInfoAlt />
              <span>
                Desde que se anuncie la partida tenéis que poneros de acuerdo
                cuando jugar y publicar la fecha aquí. Si hay cualquier
                problema, por favor contacta con el admin de tu división.
              </span>
            </InfoNote>
          ) : null}
        </SectionCard>

        {!isPublic && !tournamentDetailsLoading ? (
          <SectionCard>
            <SectionHeader>ANTES DE EMPEZAR</SectionHeader>
            {match.gamesFormat !== "BO1" ? (
              <DraftRow>
                <DraftIcon
                  src="https://www.aoe2cm.net/images/aoe2cm2.png"
                  alt="draft"
                />
                <DraftLabel>Draft mapas:</DraftLabel>
                <DraftInput
                  type="text"
                  placeholder="link draft mapas"
                  value={mapDraft}
                  onChange={(event) => setMapDraft(event.target.value)}
                />
              </DraftRow>
            ) : null}
            {match.gamesFormat !== "BO1" ? (
              <DraftRow>
                <DraftIcon
                  src="https://www.aoe2cm.net/images/aoe2cm2.png"
                  alt="draft"
                />
                <DraftLabel>Draft civis:</DraftLabel>
                <DraftInput
                  type="text"
                  placeholder="link draft civis"
                  value={civDraft}
                  onChange={(event) => setCivDraft(event.target.value)}
                />
              </DraftRow>
            ) : null}
            {match.gamesFormat !== "BO1" ? (
              <InfoNote>
                <TfiInfoAlt />
                <div>
                  <p>Antes de comenzar a jugar debéis:</p>
                  <p> - 1º draft de mapas (Anfitrión: {playerA.username} | Invitado: {playerB.username})</p>
                  <p> - 2º draft de civis (Anfitrión: {playerA.username} | Invitado: {playerB.username})</p>
                </div>
              </InfoNote>
            ) : (
              <InfoNote>
                <p>No hay draft de mapas. Se juega el mapa decidido por la organización: {BO1T8Map}</p>
                <p>Tampoco hay draft de civis. Se juega la civilización que queráis (free pick incluido "random" y "espejo")</p>
              </InfoNote>
            )}
          </SectionCard>
        ) : (
          <SectionCard>
            <SectionHeader>DRAFTS</SectionHeader>
            <DraftRow>
              <DraftIcon src="https://www.aoe2cm.net/images/aoe2cm2.png" alt="draft" />
              {mapDraft ? (
                <DraftLink href={mapDraft} target="_blank">Draft mapas</DraftLink>
              ) : (
                <DraftLabel>Draft de mapas pendiente</DraftLabel>
              )}
            </DraftRow>
            <DraftRow>
              <DraftIcon src="https://www.aoe2cm.net/images/aoe2cm2.png" alt="draft" />
              {civDraft ? (
                <DraftLink href={civDraft} target="_blank">Draft civis</DraftLink>
              ) : (
                <DraftLabel>Draft de civis pendiente</DraftLabel>
              )}
            </DraftRow>
          </SectionCard>
        )}

        <SectionCard>
          <SectionHeader>A JUGAR</SectionHeader>
          <PlayInfoGrid>
            <PlayInfoLeft>
              <FormatBadge>{match.gamesFormat}</FormatBadge>
              <FormatDesc>
                {match.gamesFormat === "PA3"
                  ? "(se juegan las 3 partidas)"
                  : match.gamesFormat === "BO5"
                  ? "(se juega al mejor de 5)"
                  : "(se juega una sola partida)"}
              </FormatDesc>
              {match.gamesFormat !== "BO1" ? (
                <GameOrderLabel>Orden de juego:</GameOrderLabel>
              ) : null}
              {match.gamesFormat === "PA3" ? (
                <GameOrderList>
                  <GameOrderItem>
                    <GameOrderNum>1</GameOrderNum> Mapa neutral
                  </GameOrderItem>
                  <GameOrderItem>
                    <GameOrderNum>2</GameOrderNum> Perdedor elige siguiente mapa
                  </GameOrderItem>
                  <GameOrderItem>
                    <GameOrderNum>3</GameOrderNum> Último mapa que queda
                  </GameOrderItem>
                </GameOrderList>
              ) : null}
              {match.gamesFormat === "BO5" ? (
                <GameOrderList>
                  <GameOrderItem>
                    <GameOrderNum>1</GameOrderNum> HM de {playerA.username}
                  </GameOrderItem>
                  <GameOrderItem>
                    <GameOrderNum>2</GameOrderNum> HM de {playerB.username}
                  </GameOrderItem>
                  <GameOrderItem>
                    <GameOrderNum>3</GameOrderNum> Mapa neutral
                  </GameOrderItem>
                  <GameOrderItem>
                    <GameOrderNum>4</GameOrderNum> HM del que vaya perdiendo
                  </GameOrderItem>
                  <GameOrderItem>
                    <GameOrderNum>5</GameOrderNum> HM restante
                  </GameOrderItem>
                </GameOrderList>
              ) : null}
            </PlayInfoLeft>
            {!isPublic ? (
              <PlayInfoRight>
                <PlayInfoTitle>Temas a tener en cuenta:</PlayInfoTitle>
                <PlayInfoItem>{">"} Poned la partida PÚBLICA</PlayInfoItem>
                <PlayInfoItem>{">"} Uníos a un canal de voz de la liga. Es OBLIGATORIO.</PlayInfoItem>
              </PlayInfoRight>
            ) : null}
          </PlayInfoGrid>
        </SectionCard>

        <SectionCard>
          <SectionHeader>{!isPublic ? "PUBLICAR RESULTADOS" : "RESULTADOS"}</SectionHeader>
          <ResultsFormInner>
            <GameTabsRow>{gameSelector()}</GameTabsRow>
            <PickRow>
              <PickCol onClick={() => setShowCivASelector(true)}>
                {civA ? (
                  <>
                    <PickImage
                      src={`${static_server}/civs/${civA.toLocaleLowerCase()}.png`}
                      alt={civA}
                    />
                    <PickLabel>{civA}</PickLabel>
                  </>
                ) : (
                  <EmptySlot>
                    <EmptyLabel>CIV</EmptyLabel>
                  </EmptySlot>
                )}
              </PickCol>
              <PickCol onClick={() => setShowMapSelector(true)}>
                {map && getMapImageUrl(map) ? (
                  <>
                    <PickMapImage src={getMapImageUrl(map)} alt={map} />
                    <PickLabel>{map !== "cm_generic" ? map : ""}</PickLabel>
                  </>
                ) : (
                  <MapEmptySlot>
                    <EmptyLabel>MAPA</EmptyLabel>
                  </MapEmptySlot>
                )}
              </PickCol>
              <PickCol onClick={() => setShowCivBSelector(true)}>
                {civB ? (
                  <>
                    <PickImage
                      src={`${static_server}/civs/${civB.toLocaleLowerCase()}.png`}
                      alt={civB}
                    />
                    <PickLabel>{civB}</PickLabel>
                  </>
                ) : (
                  <EmptySlot>
                    <EmptyLabel>CIV</EmptyLabel>
                  </EmptySlot>
                )}
              </PickCol>
            </PickRow>
            <WinnerSection>
              <WinnerPrompt>¿Quién ha ganado?</WinnerPrompt>
              <WinnerRow>
                <WinnerPill
                  $active={winner === playerAid}
                  onClick={() => !isPublic && setWinner(playerAid)}
                >
                  {playerA.username}
                </WinnerPill>
                <WinnerPill
                  $active={winner === playerBid}
                  onClick={() => !isPublic && setWinner(playerBid)}
                >
                  {playerB.username}
                </WinnerPill>
              </WinnerRow>
            </WinnerSection>
          </ResultsFormInner>
        </SectionCard>

        {!isPublic ? (
          <SectionCard>
            <SectionHeader>RECS</SectionHeader>
            <RecText>
              Recuerda publicar las recs en el canal de discord{" "}
              {division ? (
                <RecChannel>
                  #{division.name.replace(" ", "-").toLowerCase()}-recs
                </RecChannel>
              ) : null}
            </RecText>
          </SectionCard>
        ) : null}
      </ColumnRight>
    </Page>
  );
};

const Page = styled.div`
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  gap: 1.5rem;
  margin-bottom: 6rem;
  padding: 0 1rem;

  @media (max-width: 1100px) {
    flex-direction: column;
    padding: 0 0.5rem;
  }
`;

const ColumnLeft = styled.div`
  width: 32vw;
  min-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 1rem;

  @media (max-width: 1100px) {
    width: 100%;
    min-width: 0;
  }
`;

const ColumnRight = styled.div`
  flex: 1;
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Snackbar = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 0.75rem 1rem;
  z-index: 1000;
  text-align: center;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const SnackbarText = styled.span`
  font-family: var(--v-font-mono);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const SaveSnackbar = styled.div`
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  cursor: pointer;
  background: var(--v-mint);
  padding: 0.85rem 2.5rem;
  border-radius: 40px;
  box-shadow: 0 0 30px rgba(60, 255, 208, 0.25);
  transition: opacity var(--v-transition);

  &:hover {
    opacity: 0.85;
  }
`;

const SaveText = styled.span`
  font-family: var(--v-font-mono);
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #000;
`;

/* Match header card */
const MatchHeaderCard = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const StatusRow = styled.div`
  display: flex;
  justify-content: center;
`;

const StatusPill = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0.3rem 0.85rem;
  border-radius: 24px;
  border: 1px solid;

  background: ${({ $status }) =>
    $status === "finished"
      ? "rgba(60,255,208,0.12)"
      : $status === "reviewed"
      ? "rgba(60,255,208,0.12)"
      : $status === "not_started" || $status === "not-started"
      ? "rgba(201,160,78,0.12)"
      : $status === "pending_date"
      ? "rgba(255,59,59,0.12)"
      : "rgba(255,255,255,0.04)"};

  color: ${({ $status }) =>
    $status === "finished" || $status === "reviewed"
      ? "var(--v-mint)"
      : $status === "not_started" || $status === "not-started"
      ? "var(--v-gold)"
      : $status === "pending_date"
      ? "#ff3b3b"
      : "var(--v-fg-muted)"};

  border-color: ${({ $status }) =>
    $status === "finished" || $status === "reviewed"
      ? "var(--v-mint)"
      : $status === "not_started" || $status === "not-started"
      ? "var(--v-gold)"
      : $status === "pending_date"
      ? "#ff3b3b"
      : "rgba(255,255,255,0.08)"};
`;

const PhaseLabel = styled.h2`
  font-family: var(--v-font-display);
  font-size: 60px;
  font-weight: 400;
  color: var(--v-gold);
  text-align: center;
  margin: 0;
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: 1px;
  word-break: break-word;
`;

const VSMain = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

const PlayerMini = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  flex: 1;
  min-width: 0;
`;

const PlayerMiniAvatar = styled.div`
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.06);
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const PlayerMiniName = styled.span`
  font-family: var(--v-font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--v-fg);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
`;

const VSBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
`;

const VSResult = styled.div`
  font-family: var(--v-font-mono);
  font-size: 28px;
  font-weight: 700;
  color: var(--v-fg);
  display: flex;
  align-items: center;
  gap: 0.3rem;
`;

const AWTag = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: var(--v-gold);
`;

const DivisionBadge = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
  padding: 0.4rem 0.75rem;
  border: 1px solid rgba(201, 160, 78, 0.2);
  border-radius: 24px;
`;

const DivisionImg = styled.img`
  width: 1.5rem;
  height: 1.5rem;
  object-fit: contain;
`;

const DivisionName = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-gold);
`;

/* Section card */
const SectionCard = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.25rem;
`;

const SectionHeader = styled.h4`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--v-mint);
  margin: 0 0 0.75rem;
`;

/* Date section */
const DateRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--v-fg-muted);
  font-size: 13px;
`;

const DateText = styled.span`
  font-family: var(--v-font-body);
  color: var(--v-fg);
  cursor: pointer;

  &:hover {
    color: var(--v-hover);
  }
`;

const DatePickerWrap = styled.div`
  margin-top: 0.75rem;
`;

/* Info note */
const InfoNote = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
  font-family: var(--v-font-body);
  font-size: 12px;
  font-style: italic;
  color: var(--v-fg-muted);
  line-height: 1.4;

  p {
    margin: 0;
  }
`;

/* Drafts */
const DraftRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;

const DraftIcon = styled.img`
  width: 1.5rem;
  height: 1.5rem;
  object-fit: contain;
  flex-shrink: 0;
`;

const DraftLabel = styled.span`
  font-family: var(--v-font-body);
  font-size: 13px;
  color: var(--v-fg);
  white-space: nowrap;
`;

const DraftInput = styled.input`
  flex: 1;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 0.4rem 0.6rem;
  font-family: var(--v-font-mono);
  font-size: 11px;
  color: var(--v-fg);
  outline: none;

  &:focus {
    border-color: var(--v-mint);
  }

  &::placeholder {
    color: var(--v-fg-muted);
    opacity: 0.5;
  }
`;

const DraftLink = styled.a`
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--v-mint);
  text-decoration: none;

  &:hover {
    color: var(--v-hover);
  }
`;

/* Play info */
const PlayInfoGrid = styled.div`
  display: flex;
  gap: 1rem;
`;

const PlayInfoLeft = styled.div`
  flex: 1;
`;

const FormatBadge = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--v-gold);
  border: 1px solid rgba(201, 160, 78, 0.3);
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
`;

const FormatDesc = styled.p`
  font-family: var(--v-font-body);
  font-size: 12px;
  color: var(--v-fg-muted);
  margin: 0.4rem 0;
`;

const GameOrderLabel = styled.p`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-fg-muted);
  margin: 0.75rem 0 0.5rem;
`;

const GameOrderList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const GameOrderItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--v-font-body);
  font-size: 13px;
  color: var(--v-fg);
`;

const GameOrderNum = styled.div`
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-family: var(--v-font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--v-mint);
  border: 1px solid var(--v-mint);
  flex-shrink: 0;
`;

const PlayInfoRight = styled.div`
  width: 35%;
  padding: 0.75rem;
  border: 1px solid rgba(255, 59, 59, 0.2);
  border-radius: 12px;
`;

const PlayInfoTitle = styled.p`
  font-family: var(--v-font-mono);
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-fg-muted);
  margin: 0 0 0.5rem;
`;

const PlayInfoItem = styled.p`
  font-family: var(--v-font-body);
  font-size: 11px;
  color: var(--v-fg);
  margin: 0.2rem 0;
`;

/* Results form */
const ResultsFormInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const GameTabsRow = styled.div`
  display: flex;
  justify-content: center;
  gap: 1rem;
`;

const GameTabs = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const GameTab = styled.div`
  padding: 0.4rem 0.85rem;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${({ $active }) => ($active ? "#000" : "var(--v-fg-muted)")};
  background: ${({ $active }) =>
    $active ? "var(--v-mint)" : "rgba(255,255,255,0.04)"};
  border-radius: 20px;
  cursor: pointer;
  transition: background var(--v-transition);

  &:hover {
    background: ${({ $active }) =>
      $active ? "var(--v-mint)" : "rgba(255,255,255,0.08)"};
  }
`;

const GameTabLabel = styled.span`
  @media (max-width: 500px) {
    display: none;
  }
`;

const PickRow = styled.div`
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  gap: 1rem;
`;

const PickCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;

  &:hover {
    opacity: 0.7;
  }
`;

const PickImage = styled.img`
  width: 3.5rem;
  height: 3.5rem;
  object-fit: contain;
`;

const PickMapImage = styled.img`
  width: 7rem;
  height: 3.5rem;
  object-fit: contain;
`;

const PickLabel = styled.span`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--v-fg-muted);
  text-align: center;
`;

const EmptySlot = styled.div`
  width: 3.5rem;
  height: 3.5rem;
  border: 1px dashed rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MapEmptySlot = styled(EmptySlot)`
  width: 7rem;
`;

const EmptyLabel = styled.span`
  font-family: var(--v-font-mono);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.25);
`;

const WinnerSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
`;

const WinnerPrompt = styled.p`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-fg-muted);
  margin: 0;
`;

const WinnerRow = styled.div`
  display: flex;
  gap: 0.75rem;
  width: 100%;
`;

const WinnerPill = styled.div`
  flex: 1;
  text-align: center;
  padding: 0.6rem 0.5rem;
  font-family: var(--v-font-body);
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? "700" : "500")};
  color: ${({ $active }) => ($active ? "#000" : "var(--v-fg)")};
  background: ${({ $active }) =>
    $active ? "var(--v-mint)" : "rgba(255,255,255,0.04)"};
  border: ${({ $active }) =>
    $active ? "none" : "1px solid rgba(255,255,255,0.08)"};
  border-radius: 24px;
  cursor: ${({ onClick }) => (onClick ? "pointer" : "auto")};
  transition: background var(--v-transition);

  &:hover {
    background: ${({ $active, onClick }) =>
      onClick ? ($active ? "var(--v-mint)" : "rgba(255,255,255,0.08)") : ""};
  }
`;

/* Admin section */
const AdminSection = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(82, 0, 255, 0.2);
  border-radius: 20px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const AdminBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const AdminBlockLabel = styled.h5`
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-uv);
  margin: 0;
`;

const AdminStatusText = styled.p`
  font-family: var(--v-font-body);
  font-size: 12px;
  color: var(--v-fg-muted);
  margin: 0;
`;

const AdminHint = styled.i`
  font-family: var(--v-font-body);
  font-size: 11px;
  color: var(--v-fg-muted);
  line-height: 1.4;
`;

const AdminBtn = styled.button`
  background: transparent;
  border: 1px solid var(--v-mint);
  color: var(--v-mint);
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0.45rem 1rem;
  border-radius: 24px;
  cursor: pointer;
  transition: background var(--v-transition);

  &:hover {
    background: var(--v-mint);
    color: #000;
  }
`;

const AwGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const AwPill = styled.div`
  padding: 0.45rem 0.75rem;
  border: 1px solid
    ${({ $danger }) =>
      $danger ? "rgba(255,75,75,0.2)" : "rgba(255,255,255,0.08)"};
  border-radius: 12px;
  font-family: var(--v-font-mono);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${({ $active, $danger }) =>
    $active ? "#000" : $danger ? "#ff4b4b" : "var(--v-fg-muted)"};
  background: ${({ $active }) =>
    $active ? "var(--v-mint)" : "transparent"};
  cursor: pointer;
  transition: background var(--v-transition);

  &:hover {
    background: ${({ $active, $danger }) =>
      $active
        ? "var(--v-mint)"
        : $danger
        ? "rgba(255,75,75,0.1)"
        : "rgba(255,255,255,0.04)"};
  }
`;

/* Rec info */
const RecText = styled.p`
  font-family: var(--v-font-body);
  font-size: 13px;
  color: var(--v-fg);
  margin: 0;
`;

const RecChannel = styled.span`
  color: var(--v-gold);
  font-weight: 600;
`;

/* Overlays */
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 100;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
`;

const OverlayInner = styled.div`
  background: var(--v-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.5rem;
  max-width: 900px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
`;

const OverlayHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const OverlayTitle = styled.h3`
  font-family: var(--v-font-mono);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--v-mint);
  margin: 0;
`;

const CloseBtn = styled.div`
  color: var(--v-fg-muted);
  cursor: pointer;
  font-size: 18px;
  display: flex;

  &:hover {
    color: var(--v-fg);
  }
`;

const OverlayGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
`;

const OverlayItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
  padding: 0.75rem;
  border-radius: 12px;
  transition: background var(--v-transition);

  &:hover {
    background: rgba(255, 255, 255, 0.04);
  }
`;

const OverlayImg = styled.img`
  width: 6rem;
  height: 4rem;
  object-fit: contain;
  filter: grayscale(100%);
  transition: filter var(--v-transition);

  ${OverlayItem}:hover & {
    filter: grayscale(0);
  }
`;

const OverlayLabel = styled.span`
  font-family: var(--v-font-mono);
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--v-fg-muted);
`;

export default MatchPage;
