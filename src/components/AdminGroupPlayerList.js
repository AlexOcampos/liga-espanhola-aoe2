import React, { useEffect, useState } from "react";
import styled from "styled-components";
import axios from "axios";
import { Link } from "react-router-dom";
import { TfiClose, TfiPlus, TfiAngleLeft } from "react-icons/tfi";
import {
  api_v3_get_classification,
  api_v3_get_tournament_by_id,
  api_v3_update_players_to_group,
} from "../utils/constants";
import { useNavContext } from "../context/nav_context";
import { useRegistrationsContext } from "../context/registrations_context";

const AdminGroupPlayerList = ({ context }) => {
  const {
    regInProgress,
    regError,
    allRegistrations,
    updateCurrentTournament,
    current_tournament,
  } = useRegistrationsContext();

  const { tournamentId, divisionId, groupId } = context;
  const { accessToken } = useNavContext();
  const groupIdentifier = groupId.groupId;

  const [registersNotInGroup, setRegistersNotInGroup] = useState([]);
  const [registersInGroup, setRegistersInGroup] = useState([]);
  const [numRegistersInGroup, setNumRegistersInGroup] = useState(0);

  const [groupInProgress, setGroupInProgress] = useState(false);
  const [groupError, setGroupError] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [saveBtnInProgress, setSaveBtnInProgress] = useState(false);
  const [saveBtnDone, setSaveBtnDone] = useState(false);
  const [saveBtnError, setSaveBtnError] = useState(false);

  const [divisionsInProgress, setDivisionsInProgress] = useState(false);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisions, setDivisions] = useState([]);

  useEffect(() => {
    if (tournamentId !== current_tournament) {
      updateCurrentTournament(tournamentId);
    }
  }, [tournamentId, current_tournament, updateCurrentTournament]);

  useEffect(() => {
    const loadDivisions = async (tournamentId) => {
      const url = api_v3_get_tournament_by_id(tournamentId);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divs = response.data.divisions.sort((a, b) =>
            a.sequence > b.sequence ? 1 : -1
          );
          setDivisions(divs);

          const division = divs.find(
            (division) => division.divisionId === divisionId
          );
          const group = division?.groups.find(
            (group) => group.groupId === groupId
          );

          const gName = group ? group.name : "";
          setGroupName(`${division.name} - ${gName}`);

          setDivisionsInProgress(false);
          setDivisionsError(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setDivisionsInProgress(false);
          setDivisionsError(true);
          return false;
        }
      } catch (error) {
        setDivisionsInProgress(false);
        setDivisionsError(true);
        return false;
      }
    };
    const loadGroupDetails = async (tournamentId, divisionId, groupId) => {
      setGroupInProgress(true);
      const url = api_v3_get_classification(divisionId, groupId);

      try {
        setGroupInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const players = response.data.players.sort((a, b) =>
            a.username.toLowerCase() > b.username.toLowerCase() ? 1 : -1
          );

          setRegistersInGroup(players);
          setNumRegistersInGroup(players.length);
          setGroupInProgress(false);
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          setGroupInProgress(false);
          setGroupError(true);
          return false;
        }
      } catch (error) {
        if (error.response && error.response.status === 404) {
          setGroupError(false);
          setRegistersInGroup([]);
          setGroupInProgress(false);
          return true;
        } else {
          setGroupInProgress(false);
          setGroupError(true);
          return false;
        }
      }
    };

    loadDivisions(tournamentId);
    loadGroupDetails(tournamentId, divisionId, groupId);
    // eslint-disable-next-line
  }, [groupIdentifier]);

  useEffect(() => {
    if (
      allRegistrations.length > 0 &&
      registersInGroup &&
      registersInGroup.length > 0
    ) {
      const filteredApprobedRegsInTournament = allRegistrations.filter(
        (player) =>
          player.tournamentHistory.some(
            (tournament) =>
              tournament.tournamentId === tournamentId &&
              tournament.status === "APPROBED"
          )
      );

      var filteredRegs = [];
      for (var reg of filteredApprobedRegsInTournament) {
        var exists = false;

        for (var r of registersInGroup) {
          const rightId = reg.playerId ? reg.playerId : r.playerId;
          const leftId = r.playerId ? r.playerId : r.playerId;
          if (rightId === leftId) {
            exists = true;
            break;
          }
        }
        if (!exists) {
          filteredRegs.push(reg);
        }
      }

      setRegistersNotInGroup(
        filteredRegs.sort((a, b) =>
          a.username.toLowerCase() > b.username.toLowerCase() ? 1 : -1
        )
      );
    } else if (allRegistrations.length > 0) {
      const filteredApprobedRegsInTournament = allRegistrations.filter(
        (player) =>
          player.tournamentHistory.some(
            (tournament) =>
              tournament.tournamentId === tournamentId &&
              tournament.status === "APPROBED"
          )
      );
      setRegistersNotInGroup(filteredApprobedRegsInTournament);
    }
  }, [allRegistrations, registersInGroup, tournamentId]);

  useEffect(() => {
    console.log("modificado registersNotInGroup");
    console.log(registersNotInGroup);
  }, [registersNotInGroup]);

  const addPlayerInGroup = (player) => {
    var temp = registersInGroup;
    temp.push(player);
    setNumRegistersInGroup(temp.length);
    setRegistersInGroup(
      temp.sort((a, b) =>
        a.username.toLowerCase() > b.username.toLowerCase() ? 1 : -1
      )
    );

    var regsNotInGroup = registersNotInGroup.filter(
      (p) => p.playerId !== player.playerId
    );
    setRegistersNotInGroup(regsNotInGroup);
  };

  const removePlayerFromGroup = (player) => {
    var temp = registersNotInGroup;
    temp.push(player);
    setRegistersNotInGroup(
      temp.sort((a, b) =>
        a.username.toLowerCase() > b.username.toLowerCase() ? 1 : -1
      )
    );

    var regsInGroup = registersInGroup.filter(
      (p) =>
        (p.playerId ? p.playerId : p.playerId) !==
        (player.playerId ? player.playerId : player.playerId)
    );
    setRegistersInGroup(regsInGroup);
    setNumRegistersInGroup(regsInGroup.length);
  };

  const saveGroup = async () => {
    setSaveBtnInProgress(true);
    const url = api_v3_update_players_to_group(divisionId, groupId);
    try {
      console.log(`Saving....`);
      var access_token = accessToken || localStorage.getItem("access_token");
      if (!access_token) {
        console.error(
          `AdminGroupPlayerList :: saveGroup -> it's necessary be logged`
        );
        return false;
      }
      const config = {
        headers: { Authorization: `Bearer ${access_token}` },
      };
      var listOfPlayers = registersInGroup.map((reg) =>
        reg.playerId ? reg.playerId : reg.playerId
      );

      var data = listOfPlayers;
      console.log("data:");
      console.log(data);
      const response = await axios.put(url, data, config);
      if (response.status === 200) {
        setSaveBtnInProgress(false);
        setSaveBtnError(false);
        setSaveBtnDone(true);
        return true;
      } else {
        setSaveBtnInProgress(false);
        setSaveBtnDone(false);
        setSaveBtnError(true);
        console.log(
          `(${response.status}) response: ${JSON.stringify(response.data)}`
        );
        return false;
      }
    } catch (error) {
      setSaveBtnInProgress(false);
      setSaveBtnDone(false);
      setSaveBtnError(true);
      return false;
    }
  };

  if (regInProgress || groupInProgress || divisionsInProgress) {
    return (
      <Wrapper>
        <div className="loading">
          <div className="lds-dual-ring"></div>
        </div>
      </Wrapper>
    );
  }

  if (regError || groupError || divisionsError) {
    return (
      <Wrapper>
        <div className="error">
          Ha ocurrido un error cargando los inscritos y/o las divisiones
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="title">
        <h2>Admin divisions</h2>
        <div className="underline"></div>
        <div className="header-options">
          <Link to={`/admin/tournament/${tournamentId}`} className="btn">
            <TfiAngleLeft />
            Volver
          </Link>
          <span>
            <b>División - grupo:</b> {groupName}
          </span>
        </div>
      </div>
      <div className="content">
        <Column>
          <div className="column-header">
            <h3>Jugadores en el grupo: {numRegistersInGroup}</h3>
            <div className="btn" onClick={() => saveGroup()}>
              {!saveBtnInProgress && !saveBtnError && !saveBtnDone
                ? "Guardar cambios"
                : ""}
              {saveBtnError ? "ERROR! Reintentar" : ""}
              {saveBtnDone ? "GUARDADOS!!!" : ""}
              {saveBtnInProgress ? (
                <div className="lds-dual-ring-small"></div>
              ) : (
                ""
              )}
            </div>
          </div>
          <div className="column-content">
            {numRegistersInGroup === 0 ? (
              <p>
                Haz click en el listado de jugadores inscritos para añadirlos al
                grupo
              </p>
            ) : (
              ""
            )}
            {registersInGroup &&
              registersInGroup.map((player) => {
                return (
                  <Player
                    key={`player-${
                      player.playerId ? player.playerId : player.playerId
                    }`}
                  >
                    <TfiClose onClick={() => removePlayerFromGroup(player)} />
                    <span onClick={() => removePlayerFromGroup(player)}>
                      {player.username}
                    </span>
                  </Player>
                );
              })}
          </div>
        </Column>
        <Column>
          <div className="column-header">
            <h3>Jugadores inscritos</h3>
          </div>
          <div className="column-content">
            {registersNotInGroup.map((player) => {
              return (
                <Player
                  key={`player-${
                    player.playerId ? player.playerId : player.playerId
                  }`}
                >
                  <TfiPlus onClick={() => addPlayerInGroup(player)} />
                  <span onClick={() => addPlayerInGroup(player)}>
                    {player.username}
                  </span>
                </Player>
              );
            })}
          </div>
        </Column>
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  width: 100%;
  .title {
    margin-bottom: 4rem;
  }
  .content {
    display: flex;
  }

  .column-header {
    margin-bottom: 2rem;
  }
  .header-options {
    margin-top: 4rem;
  }
  .header-options > * {
    margin-left: 2rem;
    margin-right: 2rem;
  }
`;
const Column = styled.div`
  width: 50%;
`;

const Player = styled.div`
  display: flex;
  align-items: center;
  * {
    cursor: pointer;
  }

  *:hover {
    color: var(--clr-primary-light-3);
  }

  span {
    margin-left: 1.2rem;
  }
`;

export default AdminGroupPlayerList;
