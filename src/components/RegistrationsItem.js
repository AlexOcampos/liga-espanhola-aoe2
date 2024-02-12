import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";
import { useNavContext } from "../context/nav_context";
import {
  api_v3_update_player_admin,
  api_v3_update_player_tournament_status_admin,
} from "../utils/constants";
import {
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
  BANNED,
} from "../utils/constants";

import {
  BsFillHandThumbsUpFill,
  BsFillHandThumbsDownFill,
  BsBanFill,
} from "react-icons/bs";
import { TbZoomFilled } from "react-icons/tb";
import { FaUserSlash, FaHourglass } from "react-icons/fa";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";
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
];

function TournamentHistory({ tournamentHistory }) {
  return (
    <div>
      {tournamentHistory
        ? tournaments
            .slice() // Hacer una copia del array para evitar mutaciones
            .sort((a, b) => a.name.localeCompare(b.name)) // Ordenar por el atributo "name"
            .map((tournament) => {
              const tournamentInfo = tournamentHistory.find(
                (t) => t.tournamentId === tournament.tournamentId
              );

              let backgroundColor = "gray";
              let tooltip = "No ha participado en el torneo";

              if (tournamentInfo) {
                switch (tournamentInfo.status) {
                  case APPROBED:
                    backgroundColor = "var(--clr-green-dark)";
                    tooltip = "Participó en el torneo";
                    break;
                  case REJECTED:
                    backgroundColor = "var(--clr-primary-dark-2)";
                    tooltip = `Su inscripción en el torneo fue rechazada. #${tournamentInfo.comments}#`;
                    break;
                  case BANNED:
                    backgroundColor = "var(--clr-violet)";
                    tooltip = `Fue expulsado del torneo. #${tournamentInfo.comments}#`;
                    break;
                  case REV_IN_PROGRESS:
                    backgroundColor = "var(--clr-orange-dark)";
                    tooltip = `Inscripción en revisión`;
                    break;
                  case PENDING:
                    backgroundColor = "var(--clr-red-light)";
                    tooltip = `Pendiente revisar inscripción`;
                    break;
                  default:
                    break;
                }
              }

              return (
                <div
                  key={tournament.tournamentId}
                  style={{
                    backgroundColor,
                    borderRadius: "10px",
                    padding: "5px",
                    margin: "5px",
                    display: "inline-block",
                    cursor: "help",
                  }}
                  title={tooltip}
                >
                  {tournament
                    ? tournament.name.replace("Temporada", "T")
                    : "Torneo Desconocido"}
                </div>
              );
            })
        : ""}
    </div>
  );
}

const RegistrationsItem = ({
  registration,
  tournamentId,
  clans,
  clansInProgress,
  clansError,
}) => {
  const { accessToken } = useNavContext();

  // Buttons state
  const [saveChangesButton, setSaveChangesButton] = useState(false);
  const [saveBtnInProgress, setSaveBtnInProgress] = useState(false);
  const [saveBtnDone, setSaveBtnDone] = useState(false);
  const [saveBtnError, setSaveBtnError] = useState(false);

  const [clanId, setClanId] = useState(-1);
  const [clanName, setClanName] = useState("");
  const [clanImage, setClanImage] = useState("");
  const [showClanSelector, setShowClanSelector] = useState(false);

  const [editedRegistration, setEditedRegistration] = useState({
    ...registration,
  });
  const currentTournament = registration.tournamentHistory.filter(
    (t) => t.tournamentId === tournamentId
  )[0];
  const [currentTournamentStatus, setCurrentTournamentStatus] = useState(
    currentTournament ? currentTournament.status : ""
  );
  const [currentTournamentComments, setCurrentTournamentComments] = useState(
    currentTournament ? currentTournament.comments : ""
  );

  // Reg conditions
  const conditions = registration.tournamentHistory.filter(
    (cond) => cond.tournamentId === tournamentId
  );
  var cond_50games = false;
  var cond_10games_lastmonth = false;
  var cond_3months = false;

  if (conditions.length > 0) {
    conditions[0].registerConditions.forEach((cond) => {
      if (cond.name === "cond_50games") {
        cond_50games = cond.value;
      }
      if (cond.name === "cond_10games_lastmonth") {
        cond_10games_lastmonth = cond.value;
      }
      if (cond.name === "cond_3months") {
        cond_3months = cond.value;
      }
    });
  }

  useEffect(() => {
    if (saveBtnDone) {
      setTimeout(() => {
        setSaveBtnDone(false);
        setSaveChangesButton(false);
      }, 3000);
    }
  }, [saveBtnDone]);

  const handleChangeForm = (e) => {
    setSaveChangesButton(true);
    const { name, value } = e.target;
    setEditedRegistration({
      ...editedRegistration,
      [name]: value,
    });
  };

  const handleRegStatusChange = (status) => {
    // If not currentTournamentStatus, player is not register in the current tournament
    if (currentTournamentStatus) {
      setSaveChangesButton(true);

      setCurrentTournamentStatus(status);
    }
  };

  const handleCommentChange = (e) => {
    const { name, value } = e.target;
    setSaveChangesButton(true);

    setCurrentTournamentComments(value);
  };

  /* const handleRegChange = (event, registration) => {
    setSaveChangesButton(true);
    console.log(`name: ${event.target.name}`);
    console.log(`value: ${event.target.value}`);
    console.log(typeof event.target.value);
    console.log(event.target.value === "on");
    console.log(`registration:`);
    console.log(registration);
    const newTournamentHistory = registration.tournamentHistory.map((item) => {
      if (item.tournamentId === current_tournament) {
        return { ...item, [event.target.name]: event.target.value === "on" };
      }
      return item;
    });

    setEditedRegistration({
      ...editedRegistration,
      tournamentHistory: newTournamentHistory,
    });
    

    handleChange(event, {
      ...registration,
      tournamentHistory: newTournamentHistory,
    }); 
  }; */

  const handleRegChange = (event) => {
    setSaveChangesButton(true);
    const { name, checked } = event.target;
    const { tournamentHistory } = editedRegistration;

    // Encuentra el torneo actual dentro del historial
    const currentTournamentIndex = tournamentHistory.findIndex(
      (tournament) => tournament.tournamentId === tournamentId
    );

    if (currentTournamentIndex !== -1) {
      // Copia el objeto registration para evitar mutar el estado directamente
      const updatedRegistration = { ...editedRegistration };

      // Encuentra el condición actual en el torneo actual
      const currentConditionIndex = updatedRegistration.tournamentHistory[
        currentTournamentIndex
      ].registerConditions.findIndex((condition) => condition.name === name);

      if (currentConditionIndex !== -1) {
        // Actualiza el valor de la condición en el torneo actual
        updatedRegistration.tournamentHistory[
          currentTournamentIndex
        ].registerConditions[currentConditionIndex].value = checked;

        // Actualiza el estado con el nuevo objeto modificado
        setEditedRegistration(updatedRegistration);
      } else {
        // La condición no existe, añádela al torneo actual
        updatedRegistration.tournamentHistory[
          currentTournamentIndex
        ].registerConditions.push({ name, value: checked });
      }
    }
  };

  const saveRegister = async () => {
    setSaveBtnInProgress(true);

    try {
      console.log(`Saving....: ${editedRegistration.username}`);
      console.log(editedRegistration);

      var new_reg_info = { ...editedRegistration, clanId: clanId };

      const tournamentIndex = new_reg_info.tournamentHistory.findIndex(
        (tournament) => tournament.tournamentId === tournamentId
      );
      const tournamentInfo = new_reg_info.tournamentHistory[tournamentIndex];
      tournamentInfo.status = currentTournamentStatus;
      tournamentInfo.comments = currentTournamentComments;

      // Si se encuentra el torneo actual, actualizar el estado
      if (tournamentIndex !== -1) {
        new_reg_info.tournamentHistory[tournamentIndex].status =
          currentTournamentStatus;
        new_reg_info.tournamentHistory[tournamentIndex].comments =
          currentTournamentComments;
      }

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

      // Update player data
      const response = await axios.put(
        api_v3_update_player_admin(new_reg_info.playerId),
        new_reg_info,
        config
      );

      // Update player-tournament status
      const response2 = await axios.put(
        api_v3_update_player_tournament_status_admin(
          new_reg_info.playerId,
          tournamentId
        ),
        tournamentInfo,
        config
      );

      if (response.status === 200 && response2.status === 200) {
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
        console.log(
          `(${response2.status}) response: ${JSON.stringify(response2.data)}`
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

  const selectClan = (clan_id) => {
    if (!clansError && !clansInProgress && clans) {
      const clan = clans.find((clan) => clan.clanId === clan_id);
      if (clan) {
        setClanId(clan.clanId);
        setClanName(clan.name);
        setClanImage(clan.image);
      } else {
        const clanNull = clans.find((clan) => clan.name === "<No tengo clan>");
        if (clanNull) {
          setClanId(clanNull.clanId);
          setClanName(clanNull.name);
          setClanImage(clanNull.image);
        } else {
          setClanId(-1);
          setClanName("<No tengo clan>");
          setClanImage("");
        }
      }
    }

    setShowClanSelector(false);
    setSaveChangesButton(true);
  };

  useEffect(() => {
    if (!clansError && !clansInProgress && clans) {
      const clan = clans.find(
        (clan) => clan.clanId === editedRegistration.clanId
      );
      if (clan) {
        setClanId(clan.clanId);
        setClanName(clan.name);
        setClanImage(clan.image);
      } else {
        const clanNull = clans.find((clan) => clan.name === "<No tengo clan>");
        if (clanNull) {
          setClanId(clanNull.clanId);
          setClanName(clanNull.name);
          setClanImage(clanNull.image);
        } else {
          setClanId(-1);
          setClanName("<No tengo clan>");
          setClanImage("");
        }
      }
    }
  }, []);

  return (
    <Wrapper>
      <div className="register">
        <div className="row">
          <div className="column">
            Registrado: {editedRegistration.timeCreated}
          </div>
          <div className="column">
            Actualizado: {editedRegistration.timeUpdated}
          </div>

          <div className="column">
            Discord: {editedRegistration.discordUsername}
          </div>
        </div>

        <div className="row">
          <div className="column-1">
            {editedRegistration.discordAvatarURL ? (
              <img
                className="clan-logo"
                src={editedRegistration.discordAvatarURL}
                alt={editedRegistration.discordUsername}
                title={editedRegistration.discordUsername}
              />
            ) : (
              <p>Sin avatar de discord</p>
            )}
          </div>
          <div className="column">
            <div className="row-input">
              <span>Username:</span>
              <input
                className="input-text-field"
                type="text"
                placeholder="username"
                name="username"
                value={
                  editedRegistration.username ? editedRegistration.username : ""
                }
                onChange={handleChangeForm}
              />
            </div>
            <div className="row-input">
              <span>oldUserId:</span>
              <input
                className="input-text-field"
                type="text"
                placeholder="oldUserId"
                name="oldUserId"
                value={
                  editedRegistration.oldUserId
                    ? editedRegistration.oldUserId
                    : ""
                }
                onChange={handleChangeForm}
              />
            </div>
            <div className="row-input">
              <span>Email:</span>
              <input
                className="input-text-field"
                type="text"
                placeholder="email"
                name="email"
                value={editedRegistration.email ? editedRegistration.email : ""}
                onChange={handleChangeForm}
              />
            </div>
            <div className="row-input">
              <span>aoe2ProfileId:</span>
              <input
                className="input-text-field"
                type="text"
                placeholder="aoe2ProfileId"
                name="aoe2ProfileId"
                value={
                  editedRegistration.aoe2ProfileId
                    ? editedRegistration.aoe2ProfileId
                    : ""
                }
                onChange={handleChangeForm}
              />
            </div>
            <div className="row-input" style={{ marginTop: "1rem" }}>
              <a
                href={`https://aoe2.net/#aoe2de-profile-${editedRegistration.aoe2ProfileId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                  alt="AoE2 Net"
                  title="AoE2 Net"
                />{" "}
              </a>
              <a
                href={`https://smurf.new-chapter.eu/check_player?player_id=${editedRegistration.aoe2ProfileId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/smurf.svg"
                  alt="Smurf database"
                  title="Smurf database"
                />{" "}
              </a>
              <a
                href={`https://www.aoe2insights.com/user/${editedRegistration.aoe2ProfileId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2insights.webp"
                  alt="AoE2 Insights"
                  title="AoE2 Insights"
                />{" "}
              </a>
              <a
                href={`https://aoe2.gg/profile/${editedRegistration.aoe2ProfileId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2_gg.svg"
                  alt="AoE2.gg"
                  title="AoE2.gg"
                />{" "}
              </a>
            </div>
          </div>
          <div className="column">
            {currentTournamentStatus ? (
              <div className="reg-conditions">
                <p className="reg-condition">
                  <input
                    type="checkbox"
                    defaultChecked={cond_50games}
                    name="cond_50games"
                    onChange={(event) => handleRegChange(event)}
                  />{" "}
                  ¿Ha jugado 50 games?
                </p>
                <p className="reg-condition">
                  <input
                    type="checkbox"
                    defaultChecked={cond_10games_lastmonth}
                    name="cond_10games_lastmonth"
                    onChange={(event) => handleRegChange(event)}
                  />{" "}
                  ¿Ha jugado 10 games en el último mes?
                </p>
                <p className="reg-condition">
                  <input
                    type="checkbox"
                    defaultChecked={cond_3months}
                    name="cond_3months"
                    onChange={(event) => handleRegChange(event)}
                  />{" "}
                  ¿La cuenta tiene más de 3 meses de antigüedad?
                </p>
              </div>
            ) : (
              ""
            )}
          </div>
          <div className="column last-column">
            {clanImage ? (
              <div className="clan-icon">
                <img
                  src={clanImage}
                  alt={clanName}
                  title={clanName}
                  onClick={() => setShowClanSelector(true)}
                />
                <span>{clanName}</span>
              </div>
            ) : (
              ""
            )}
          </div>
        </div>

        <div>
          <h4>Historial de Torneos:</h4>
          <TournamentHistory
            tournamentHistory={editedRegistration.tournamentHistory}
            tournaments={tournaments}
          />
        </div>

        <div style={{ width: "100%" }}>
          <h4>Estado registro:</h4>
        </div>
        {currentTournamentStatus ? (
          <textarea
            className="input-text-field-large"
            placeholder="Comentarios"
            name={`comments-${tournamentId}`}
            value={currentTournamentComments ? currentTournamentComments : ""}
            onChange={(e) => handleCommentChange(e)}
          />
        ) : (
          <div>El jugador no está registrado el el torneo</div>
        )}
        <div className="row">
          <div className="reg-buttons">
            {saveChangesButton ? (
              <div className="btn" onClick={() => saveRegister()}>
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
            ) : (
              ""
            )}
            <span
              className={`registry not-reg ${
                !currentTournamentStatus ? "selected" : ""
              }`}
            >
              <FaUserSlash title="No registrado esta temporada" />
            </span>
            <span
              className={`registry reg-pend ${
                currentTournamentStatus === PENDING ? "selected" : ""
              } ${!currentTournamentStatus ? "disabled" : ""}`}
              onClick={(event) => handleRegStatusChange(PENDING)}
            >
              <FaHourglass title="Pendiente revisar" />
            </span>
            <span
              className={`registry reg-prog ${
                currentTournamentStatus === REV_IN_PROGRESS ? "selected" : ""
              } ${!currentTournamentStatus ? "disabled" : ""}`}
              onClick={(event) => handleRegStatusChange(REV_IN_PROGRESS)}
            >
              <TbZoomFilled title="Revisión en curso" />
            </span>
            <span
              className={`registry reg-acep ${
                currentTournamentStatus === APPROBED ? "selected" : ""
              } ${!currentTournamentStatus ? "disabled" : ""}`}
              onClick={(event) => handleRegStatusChange(APPROBED)}
            >
              <BsFillHandThumbsUpFill title="Aceptado" />
            </span>
            <span
              className={`registry reg-reje ${
                currentTournamentStatus === REJECTED ? "selected" : ""
              } ${!currentTournamentStatus ? "disabled" : ""}`}
              onClick={(event) => handleRegStatusChange(REJECTED)}
            >
              <BsFillHandThumbsDownFill title="Rechazado" />
            </span>
            <span
              className={`registry reg-bann ${
                currentTournamentStatus === BANNED ? "selected" : ""
              } ${!currentTournamentStatus ? "disabled" : ""}`}
              onClick={(event) => handleRegStatusChange(BANNED)}
            >
              <BsBanFill title="Baneado" />
            </span>
          </div>
        </div>
        <div
          className={
            showClanSelector ? "row-clan-selector" : "hide-clan-selector"
          }
        >
          {clans.map((clan) => {
            return (
              <div
                className="clan-icon"
                key={`${registration.userId}-clan-icon-${clan.clanId}`}
                onClick={() => selectClan(clan.clanId)}
              >
                <img src={clan.image} alt={clan.name} />
                <span>{clan.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.article`
  h4 {
    margin-top: 1rem;
  }
  .lds-dual-ring-small {
    display: inline-block;
    width: 36px;
    height: 36px;
  }
  .lds-dual-ring-small:after {
    content: " ";
    display: block;
    width: 32px;
    height: 32px;
    margin: 0px;
    border-radius: 50%;
    border: 6px solid var(--clr-primary);
    border-color: var(--clr-primary) transparent var(--clr-primary) transparent;
    animation: lds-dual-ring 1.2s linear infinite;
  }
  @keyframes lds-dual-ring-small {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .input-text-field {
    background: transparent;
    height: 2rem;
    width: 80%;
    border: 0;
    border-bottom: 1px solid var(--clr-grey-1);
    outline: 0;
    color: var(--clr-grey-1);

    transition: border-color 0.2s;
  }
  .input-text-field-large {
    background: transparent;
    height: 150px;
    border: 1px solid var(--clr-grey-1);
    padding: 0.2rem;
    outline: 0;
    color: var(--clr-grey-1);

    transition: border-color 0.2s;
  }

  .user-details-row {
    display: flex;
    align-items: center;
    margin-bottom: 0.4rem;
  }
  .user-details-row-2 {
    display: flex;
    flex-direction: column;
    align-items: left;
    margin-bottom: 0.4rem;
  }
  .rss-icon {
    width: 2rem;
    margin-right: 0.5rem;
  }
  .user-details {
    display: flex;
    align-items: center;
    margin-bottom: 0.8rem;
    img {
      margin-left: 0.3rem;
    }
    span {
      font-weight: bold;
      font-size: 1.2rem;
    }
  }
  .btn {
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
    margin-right: 3rem;
    height: 50px;
  }

  .registry {
    border-radius: 16px;
    padding: 0.5rem;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-left: 1rem;
    margin-right: 1rem;
    margin-top: 0.5rem;
    filter: grayscale(100%);
    transition: filter 0.3s ease-in-out;
    cursor: pointer;
    background-color: var(--clr-black);
    .rss-icon {
      margin: 0;
    }
  }

  .registry:hover {
    filter: grayscale(40%);
  }

  .selected {
    filter: grayscale(0%);
  }

  .not-reg {
    background-color: var(--clr-light-blue);
    cursor: not-allowed;
  }
  .disabled {
    cursor: not-allowed;
  }

  .reg-pend {
    background-color: var(--clr-red-light);
  }

  .reg-acep {
    background-color: var(--clr-green-dark);
  }

  .reg-reje {
    background-color: var(--clr-primary-dark-2);
  }

  .reg-prog {
    background-color: var(--clr-orange-dark);
  }

  .reg-bann {
    background-color: var(--clr-violet);
  }

  /* Selector clanes */
  .hide-clan-selector {
    display: none;
  }

  .row-clan-selector {
    margin-top: 2rem;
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
      align-items: center;
      /* align-content: center; */
      justify-content: center;
      display: flex;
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
  /* Selector clanes */

  .clan-logo {
    width: 6rem;
    cursor: pointer;
  }

  .register {
    margin: 0.5rem;
    padding: 1rem;
    border: 1px solid #fff;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
  }

  .row {
    display: flex;
    width: 100%;
    min-height: 3rem;
  }
  .reg-buttons {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 1rem;
  }
  .column-1 {
    width: 10%;
  }

  .column {
    width: 30%;
  }

  .reg-condition {
    font-size: small;
    margin: 0;
  }

  .reg-conditions {
    margin-left: 3rem;
    margin-top: 2rem;
  }

  .reg-elo {
    margin-top: 1rem;
  }

  a:hover {
    color: var(--clr-primary);
  }

  .last-column {
    display: flex;
    justify-content: end;
  }

  .row-input {
    display: flex;
    align-items: end;

    span {
      margin-right: 1rem;
      min-width: 6rem;
    }
  }

  @media (max-width: 992px) {
    .row {
      display: flex;
      flex-direction: column;
      margin-bottom: 2rem;
    }
    .reg-buttons {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;

      .btn {
        width: 100%;
        text-align: center;
        margin-right: 0.5rem;
        margin-left: 0.5rem;
      }
    }
    .registry {
      margin-left: 0.5rem;
      margin-right: 0.5rem;
    }
    .column-1 {
      width: 100%;
    }
    .column {
      width: 100%;
    }
    .last-column {
      margin-top: 2rem;
      justify-content: start;
    }

    .input-text-field-large {
      width: 90%;
    }
  }
`;

export default RegistrationsItem;
