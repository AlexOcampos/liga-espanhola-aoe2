import React, { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import axios from "axios";
import { useNavContext } from "../context/nav_context";
import { useTournamentData } from "../hooks/useTournamentData";
import {
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
  BANNED,
  api_v3_update_player_admin,
  api_v3_update_player_tournament_status_admin,
} from "../utils/constants";

import {
  BsFillHandThumbsUpFill,
  BsFillHandThumbsDownFill,
  BsBanFill,
} from "react-icons/bs";
import { TbZoomFilled } from "react-icons/tb";
import { FaUserSlash, FaHourglass } from "react-icons/fa";
import { TournamentHistory, Aoe2InfoPopup, Loading } from "../components/";
import UserFormFields from "./form/UserFormFields";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

// Constants
const DEFAULT_CLAN = {
  clanId: -1,
  name: "<No tengo clan>",
  image: "",
};

const REGISTRATION_STATUS_ICONS = {
  [PENDING]: { Icon: FaHourglass, title: "Pendiente revisar" },
  [REV_IN_PROGRESS]: { Icon: TbZoomFilled, title: "Revisión en curso" },
  [APPROBED]: { Icon: BsFillHandThumbsUpFill, title: "Aceptado" },
  [REJECTED]: { Icon: BsFillHandThumbsDownFill, title: "Rechazado" },
  [BANNED]: { Icon: BsBanFill, title: "Baneado" },
};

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

const CONDITIONS = [
  { name: "cond_50games", label: "+50 games" },
  {
    name: "cond_10games_lastmonth",
    label: "10 games mes",
  },
  {
    name: "cond_3months",
    label: "+3 meses antigüedad",
  },
];

// Helper functions
const getStatusClass = (status) => {
  const statusClasses = {
    [PENDING]: "reg-pend",
    [REV_IN_PROGRESS]: "reg-prog",
    [APPROBED]: "reg-acep",
    [REJECTED]: "reg-reje",
    [BANNED]: "reg-bann",
  };
  return statusClasses[status] || "";
};

const RegistrationsItem = ({
  registration,
  tournamentId,
  clans,
  clansInProgress,
  clansError,
}) => {
  const { accessToken } = useNavContext();
  const {
    loading: loadingTournaments,
    error: errorTournaments,
    tournaments,
  } = useTournamentData();

  const [uiState, setUiState] = useState({
    openPopup: false,
    showClanSelector: false,
  });

  const [saveState, setSaveState] = useState({
    showButton: false,
    inProgress: false,
    done: false,
    error: false,
  });

  const [clanState, setClanState] = useState({
    id: -1,
    name: "",
    image: "",
  });

  const [editedRegistration, setEditedRegistration] = useState({
    ...registration,
  });

  const [tournamentState, setTournamentState] = useState({
    status: "",
    comments: "",
  });

  // Initialize tournament data when component mounts
  useEffect(() => {
    const tournament = registration.tournamentHistory.find(
      (t) => t.tournamentId === tournamentId
    );

    if (tournament) {
      setTournamentState({
        status: tournament.status || "",
        comments: tournament.comments || "",
      });
    }

    // Ensure tournament has registerConditions
    setEditedRegistration((prev) => {
      const updated = { ...prev };
      const tournamentIndex = updated.tournamentHistory.findIndex(
        (t) => t.tournamentId === tournamentId
      );

      if (tournamentIndex !== -1) {
        if (!updated.tournamentHistory[tournamentIndex].registerConditions) {
          updated.tournamentHistory[tournamentIndex].registerConditions = [];
        }
      }

      return updated;
    });
  }, [registration.tournamentHistory, tournamentId]);

  // Get registration conditions
  const conditions = useMemo(() => {
    const currentTournament = editedRegistration.tournamentHistory.find(
      (t) => t.tournamentId === tournamentId
    );

    const currentConditions = currentTournament?.registerConditions || [];

    const conditionsMap = CONDITIONS.reduce((acc, condition) => {
      const existingCondition = currentConditions.find(
        (c) => c.name === condition.name
      );
      acc[condition.name] = existingCondition ? existingCondition.value : false;
      return acc;
    }, {});

    return conditionsMap;
  }, [editedRegistration, tournamentId]);

  useEffect(() => {
    if (saveState.done) {
      setTimeout(() => {
        setSaveState((prev) => ({ ...prev, done: false, showButton: false }));
      }, 3000);
    }
  }, [saveState.done]);

  const handleChangeForm = (e) => {
    const { name, value } = e.target;
    setSaveState((prev) => ({ ...prev, showButton: true }));
    setEditedRegistration((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegStatusChange = (status) => {
    if (tournamentState.status) {
      setSaveState((prev) => ({ ...prev, showButton: true }));
      setTournamentState((prev) => ({ ...prev, status }));
    }
  };

  const handleCommentChange = (e) => {
    const { value } = e.target;
    setSaveState((prev) => ({ ...prev, showButton: true }));
    setTournamentState((prev) => ({ ...prev, comments: value }));
  };

  const handleRegChange = (name) => {
    setSaveState((prev) => ({ ...prev, showButton: true }));

    setEditedRegistration((prev) => {
      const updated = { ...prev };
      const tournamentIndex = updated.tournamentHistory.findIndex(
        (t) => t.tournamentId === tournamentId
      );

      if (tournamentIndex !== -1) {
        const tournament = updated.tournamentHistory[tournamentIndex];
        const conditionIndex = tournament.registerConditions.findIndex(
          (c) => c.name === name
        );

        if (conditionIndex !== -1) {
          // Toggle existing condition
          tournament.registerConditions[conditionIndex].value =
            !tournament.registerConditions[conditionIndex].value;
        } else {
          // Add new condition
          tournament.registerConditions.push({
            name,
            value: true,
          });
        }
      }

      return updated;
    });
  };

  const saveRegister = async () => {
    setSaveState((prev) => ({ ...prev, inProgress: true, error: false }));

    try {
      const new_reg_info = { ...editedRegistration, clanId: clanState.id };
      const tournamentIndex = new_reg_info.tournamentHistory.findIndex(
        (tournament) => tournament.tournamentId === tournamentId
      );

      const tournamentInfo = {
        ...new_reg_info.tournamentHistory[tournamentIndex],
        status: tournamentState.status,
        comments: tournamentState.comments,
      };

      if (tournamentIndex !== -1) {
        new_reg_info.tournamentHistory[tournamentIndex] = tournamentInfo;
      }

      const access_token = accessToken || localStorage.getItem("access_token");
      if (!access_token) {
        console.error(
          "RegistrationsContext :: fetchRegistrations -> it's necessary to be logged in"
        );
        return false;
      }

      const config = { headers: { Authorization: `Bearer ${access_token}` } };
      const [response, response2] = await Promise.all([
        axios.put(
          api_v3_update_player_admin(new_reg_info.playerId),
          new_reg_info,
          config
        ),
        axios.put(
          api_v3_update_player_tournament_status_admin(
            new_reg_info.playerId,
            tournamentId
          ),
          tournamentInfo,
          config
        ),
      ]);

      if (response.status === 200 && response2.status === 200) {
        setSaveState((prev) => ({
          ...prev,
          inProgress: false,
          error: false,
          done: true,
        }));
        return true;
      }

      console.error(
        `Save failed: (${response.status}) ${JSON.stringify(response.data)}, ` +
          `(${response2.status}) ${JSON.stringify(response2.data)}`
      );
      setSaveState((prev) => ({
        ...prev,
        inProgress: false,
        error: true,
        done: false,
      }));
      return false;
    } catch (error) {
      console.error("Save failed:", error);
      setSaveState((prev) => ({
        ...prev,
        inProgress: false,
        error: true,
        done: false,
      }));
      return false;
    }
  };

  const selectClan = (clan_id) => {
    if (!clansError && !clansInProgress && clans) {
      const clan =
        clans.find((c) => c.clanId === clan_id) ||
        clans.find((c) => c.name === "<No tengo clan>") ||
        DEFAULT_CLAN;

      setClanState({
        id: clan.clanId,
        name: clan.name,
        image: clan.image,
      });
    }

    setUiState((prev) => ({ ...prev, showClanSelector: false }));
    setSaveState((prev) => ({ ...prev, showButton: true }));
  };

  // Initialize clan state
  useEffect(() => {
    if (!clansError && !clansInProgress && clans) {
      const clan =
        clans.find((c) => c.clanId === editedRegistration.clanId) ||
        clans.find((c) => c.name === "<No tengo clan>") ||
        DEFAULT_CLAN;

      setClanState({
        id: clan.clanId,
        name: clan.name,
        image: clan.image,
      });
    }
  }, [clans, clansError, clansInProgress, editedRegistration.clanId]);

  return (
    <Wrapper>
      <div className="register">
        <div className="row">
          <div className="column">Id: {editedRegistration.playerId}</div>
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
            <UserFormFields
              editedRegistration={editedRegistration}
              onInputChange={handleChangeForm}
              AOE2_RESOURCES={AOE2_RESOURCES}
            />
          </div>
          <div className="column">
            {tournamentState.status ? (
              <div className="reg-conditions">
                <div className="conditions-buttons">
                  {CONDITIONS.map((condition) => (
                    <button
                      key={condition.name}
                      className={`condition-btn ${
                        conditions[condition.name] ? "active" : "outlined"
                      }`}
                      onClick={() => handleRegChange(condition.name)}
                    >
                      {condition.label}
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-primary btn-small"
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, openPopup: true }))
                  }
                >
                  Open AoE2 info
                </button>
                {uiState.openPopup && (
                  <Aoe2InfoPopup
                    setOpenPopup={(open) =>
                      setUiState((prev) => ({ ...prev, openPopup: open }))
                    }
                    user={editedRegistration}
                  />
                )}
              </div>
            ) : null}
          </div>

          <div className="column last-column">
            {clanState.image && (
              <div className="clan-icon">
                <img
                  src={clanState.image}
                  alt={clanState.name}
                  title={clanState.name}
                  onClick={() =>
                    setUiState((prev) => ({ ...prev, showClanSelector: true }))
                  }
                />
                <span>{clanState.name}</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h4>Historial de Torneos:</h4>
          {loadingTournaments ? (
            <Loading />
          ) : errorTournaments ? (
            <p>Error cargando los torneos</p>
          ) : (
            <TournamentHistory
              tournamentHistory={editedRegistration.tournamentHistory}
              tournaments={tournaments || []}
            />
          )}
        </div>

        <div style={{ width: "100%" }}>
          <h4>Estado registro:</h4>
        </div>
        {tournamentState.status ? (
          <textarea
            className="input-text-field-large"
            placeholder="Comentarios"
            name={`comments-${tournamentId}`}
            value={tournamentState.comments || ""}
            onChange={(e) => handleCommentChange(e)}
          />
        ) : (
          <div>El jugador no está registrado el el torneo</div>
        )}
        <div className="row">
          <div className="reg-buttons">
            {saveState.showButton && (
              <div className="btn" onClick={saveRegister}>
                {!saveState.inProgress && !saveState.error && !saveState.done
                  ? "Guardar cambios"
                  : saveState.error
                  ? "ERROR! Reintentar"
                  : saveState.done
                  ? "GUARDADOS!!!"
                  : null}
                {saveState.inProgress && (
                  <div className="lds-dual-ring-small" />
                )}
              </div>
            )}
            <span
              className={`registry not-reg ${
                !tournamentState.status ? "selected" : ""
              }`}
            >
              <FaUserSlash title="No registrado esta temporada" />
            </span>
            {Object.entries(REGISTRATION_STATUS_ICONS).map(
              ([status, { Icon, title }]) => (
                <span
                  key={status}
                  className={`registry ${getStatusClass(status)} ${
                    tournamentState.status === status ? "selected" : ""
                  } ${!tournamentState.status ? "disabled" : ""}`}
                  onClick={() => handleRegStatusChange(status)}
                >
                  <Icon title={title} />
                </span>
              )
            )}
          </div>
        </div>
        <div
          className={
            uiState.showClanSelector
              ? "row-clan-selector"
              : "hide-clan-selector"
          }
        >
          {clans.map((clan) => (
            <div
              className="clan-icon"
              key={`${registration.userId}-clan-icon-${clan.clanId}`}
              onClick={() => selectClan(clan.clanId)}
            >
              <img src={clan.image} alt={clan.name} />
              <span>{clan.name}</span>
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
};

RegistrationsItem.propTypes = {
  registration: PropTypes.shape({
    playerId: PropTypes.string,
    username: PropTypes.string,
    discordUsername: PropTypes.string,
    discordAvatarURL: PropTypes.string,
    oldUserId: PropTypes.string,
    email: PropTypes.string,
    aoe2ProfileId: PropTypes.string,
    tournamentHistory: PropTypes.arrayOf(
      PropTypes.shape({
        tournamentId: PropTypes.string,
        status: PropTypes.string,
        comments: PropTypes.string,
        registerConditions: PropTypes.arrayOf(
          PropTypes.shape({
            name: PropTypes.string,
            value: PropTypes.bool,
          })
        ),
      })
    ),
    clanId: PropTypes.number,
  }).isRequired,
  tournamentId: PropTypes.string.isRequired,
  clans: PropTypes.arrayOf(
    PropTypes.shape({
      clanId: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      image: PropTypes.string.isRequired,
    })
  ).isRequired,
  clansInProgress: PropTypes.bool.isRequired,
  clansError: PropTypes.bool.isRequired,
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

  .conditions-buttons {
    display: flex;
    gap: 0.8rem;
    margin-bottom: 1rem;
  }

  .column + .column {
    margin-left: 2rem;
  }

  .condition-btn {
    padding: 0.75rem 1.5rem;
    border: 2px solid var(--clr-primary);
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    font-size: 0.9rem;
    min-width: 160px;
    height: 48px;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
  }

  .condition-btn.outlined {
    background: transparent;
    color: var(--clr-grey-1);
    border-color: var(--clr-grey-1);
  }

  .condition-btn.active {
    background: var(--clr-grey-1);
    color: var(--clr-black);
    border-color: var(--clr-grey-1);
  }

  .reg-conditions {
    margin-left: 0;
    margin-top: 1rem;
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
