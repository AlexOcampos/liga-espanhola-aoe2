import React, { useEffect, useState } from "react";
import styled from "styled-components";
import axios from "axios";
import { Link } from "react-router-dom";
import { TfiClose, TfiPlus, TfiAngleLeft } from "react-icons/tfi";
import { group_detail_url, set_players_in_group_url } from "../utils/constants";
import { useRegistrationsContext } from "../context/registrations_context";
import { useNavContext } from "../context/nav_context";

const AdminGroupPlayerList = ({ groupId }) => {
  const { accessToken } = useNavContext();
  const groupIdentifier = groupId.groupId;
  const {
    regInProgress,
    regError,
    regCompleted,
    registrations,
  } = useRegistrationsContext();

  const [registersNotInGroup, setRegistersNotInGroup] = useState([]);
  const [registersInGroup, setRegistersInGroup] = useState([]);
  const [numRegistersInGroup, setNumRegistersInGroup] = useState(0);
  const [groupInProgress, setGroupInProgress] = useState(false);
  const [groupCompleted, setGroupCompleted] = useState(false);
  const [groupError, setGroupError] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [saveChangesButton, setSaveChangesButton] = useState(false);
  const [saveBtnInProgress, setSaveBtnInProgress] = useState(false);
  const [saveBtnDone, setSaveBtnDone] = useState(false);
  const [saveBtnError, setSaveBtnError] = useState(false);

  const loadGroupDetails = async () => {
    setGroupInProgress(true);
    const url = `${group_detail_url.replace(":groupId", groupId)}`;

    try {
      setGroupInProgress(true);
      const response = await axios.get(url);
      if (response.status === 200) {
        const players = response.data.players.sort((a, b) =>
          a.username.toLowerCase() > b.username.toLowerCase() ? 1 : -1
        );

        const gName = response.data.name;
        setGroupName(gName);
        setRegistersInGroup(players);
        setNumRegistersInGroup(players.length);
        setGroupInProgress(false);
        setGroupCompleted(true);
        return true;
      } else {
        console.log(`(${response.status}) response: ${response.data}`);
        setGroupInProgress(false);
        setGroupError(true);
        return false;
      }
    } catch (error) {
      setGroupInProgress(false);
      setGroupError(true);
      return false;
    }
  };

  useEffect(() => {
    loadGroupDetails(groupIdentifier);
    // eslint-disable-next-line
  }, [groupIdentifier]);

  useEffect(() => {
    var filteredRegs = [];
    for (var reg of registrations) {
      var exists = false;

      for (var r of registersInGroup) {
        const rightId = reg.userId ? reg.userId : r.playerId;
        const leftId = r.userId ? r.userId : r.playerId;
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
      filteredRegs
        .filter((reg) => reg.status === "APPROBED")
        .sort((a, b) =>
          a.username.toLowerCase() > b.username.toLowerCase() ? 1 : -1
        )
    );
  }, [registrations]);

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
      (p) => p.userId !== player.userId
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
        (p.userId ? p.userId : p.playerId) !==
        (player.userId ? player.userId : player.playerId)
    );
    setRegistersInGroup(regsInGroup);
    setNumRegistersInGroup(regsInGroup.length);
  };

  const saveGroup = async () => {
    setSaveBtnInProgress(true);
    const url = set_players_in_group_url.replace(":groupId", groupId);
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
        reg.userId ? reg.userId : reg.playerId
      );

      var data = { players: listOfPlayers };
      console.log("data:");
      console.log(data);
      const response = await axios.put(url, data, config);
      if (response.status === 201) {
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

  if (regInProgress || groupInProgress) {
    return (
      <Wrapper>
        <div className="loading">
          <div className="lds-dual-ring"></div>
        </div>
      </Wrapper>
    );
  }

  if (regError || groupError) {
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
          <Link to="/admin/divisions" className="btn">
            <TfiAngleLeft />
            Volver
          </Link>
          <span>Grupo: {groupName}</span>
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
            {registersInGroup.map((player) => {
              return (
                <Player
                  key={`player-${
                    player.userId ? player.userId : player.playerId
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
                    player.userId ? player.userId : player.playerId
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
