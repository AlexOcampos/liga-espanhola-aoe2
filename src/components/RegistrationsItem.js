import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";
import { useRegistrationsContext } from "../context/registrations_context";
import { clans, update_player_url_admin, season_id } from "../utils/constants";
import { useNavContext } from "../context/nav_context";
import {
  current_season,
  NEW_USER,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
} from "../utils/constants";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

const RegistrationsItem = ({ registration }) => {
  const { updateRegistration, handleChange } = useRegistrationsContext();
  const clanId = registration.clanId ? registration.clanId : -1;
  const clan = clans.filter((clan) => clan.id === clanId);
  const { image: imageClan, name: nameClan } = clan[0];
  const [image, setImage] = useState(imageClan);
  const [name, setName] = useState(nameClan);
  const conditions = registration.registerConditions.filter(
    (cond) => cond.seasonId === season_id
  );
  const cond_50 = conditions.filter((cond) => cond.name === "cond_50games");
  const cond50games = cond_50 && cond_50.length > 0 ? cond_50[0].value : false;
  const cond_10lastmonth = conditions.filter(
    (cond) => cond.name === "cond_10games_lastmonth"
  );
  const cond10gamesLastMonth =
    cond_10lastmonth && cond_10lastmonth.length > 0
      ? cond_10lastmonth[0].value
      : false;

  const cond_3months = conditions.filter(
    (cond) => cond.name === "cond_3months"
  );
  const cond3months =
    cond_3months && cond_3months.length > 0 ? cond_3months[0].value : false;

  const cond_bans = conditions.filter((cond) => cond.name === "cond_bans");
  const condban =
    cond_bans && cond_bans.length > 0 ? cond_bans[0].value : false;

  const [showClanSelector, setShowClanSelector] = useState(false);
  const [saveChangesButton, setSaveChangesButton] = useState(false);
  const [saveBtnInProgress, setSaveBtnInProgress] = useState(false);
  const [saveBtnDone, setSaveBtnDone] = useState(false);
  const [saveBtnError, setSaveBtnError] = useState(false);

  const { accessToken } = useNavContext();

  useEffect(() => {
    if (saveBtnDone) {
      setTimeout(function() {
        setSaveBtnDone(false);
        setSaveChangesButton(false);
      }, 3000);
    }
  }, [saveBtnDone]);

  const handleRegChange = (event, registration) => {
    setSaveChangesButton(true);
    var new_reg = { ...registration };

    for (var i = 0; i < new_reg.seasonInfo.length; i++) {
      if (new_reg.seasonInfo[i].seasonId === current_season) {
        new_reg.seasonInfo[i][event.target.name] = event.target.value;
      }
    }
    console.log(new_reg);

    handleChange(event, new_reg);
  };

  const handleRegStatusChange = (event, registration, status) => {
    setSaveChangesButton(true);
    let e = { target: {} };
    e.target.name = "status";
    e.target.value = status;

    var new_reg = { ...registration };

    for (var i = 0; i < new_reg.seasonInfo.length; i++) {
      if (new_reg.seasonInfo[i].seasonId === current_season) {
        new_reg.seasonInfo[i].status = status;
      }
    }

    handleChange(e, new_reg);
  };

  const selectClan = (clanId) => {
    console.log(`clanId: ${clanId}`);
    const clan = clans.filter((clan) => clan.id === clanId);
    const { image: imageClan, name: nameClan } = clan[0];

    setImage(imageClan);
    setName(nameClan);

    setSaveChangesButton(true);
    updateRegistration({ ...registration, clanId: clanId });
    setShowClanSelector(false);
  };

  const saveRegister = async (registration) => {
    setSaveBtnInProgress(true);
    const url = update_player_url_admin;
    try {
      console.log(`Saving....: ${registration.username}`);
      console.log(registration);
      var access_token = accessToken || localStorage.getItem("access_token");
      if (!access_token) {
        console.error(
          `RegistrationsContext :: fetchRegistrations -> it's necessary be loged`
        );
        return false;
      }
      const config = {
        headers: { Authorization: `Bearer ${access_token}` },
      };
      var data = registration;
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

  return (
    <Wrapper>
      <div className="register">
        {registration.timeCreated || registration.timeUpdated ? (
          <div className="row">
            {registration.timeCreated ? (
              <div className="column">
                <p>Registrado: {registration.timeCreated}</p>
              </div>
            ) : (
              ""
            )}
            {registration.timeUpdated ? (
              <div className="column">
                <p>Actualizado: {registration.timeUpdated}</p>
              </div>
            ) : (
              ""
            )}
            {registration.aoe2Country ? (
              <div className="column">
                <p>País: {registration.aoe2Country}</p>
              </div>
            ) : (
              ""
            )}
          </div>
        ) : (
          ""
        )}
        <div className="row">
          <div className="column-1">
            {image ? (
              <img
                className="clan-logo"
                src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${image}`}
                alt={name}
                onClick={() => setShowClanSelector(true)}
                title="Click para editar el clan"
              />
            ) : (
              `clan: ${registration.clan}`
            )}
            {registration.discordAvatarURL ? (
              <img
                className="clan-logo"
                src={registration.discordAvatarURL}
                alt={registration.discordUsername}
                title={registration.discordUsername}
              />
            ) : (
              <p>Sin avatar de discord</p>
            )}
          </div>
          <div className="column">
            <div className="user-details">
              <input
                className="input-text-field"
                type="text"
                placeholder="username"
                name="username"
                value={registration.username ? registration.username : ""}
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
            <div className="user-details-row">
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_color.jpg"
                alt="discord"
              />{" "}
              <span>{registration.discordUsername}</span>
            </div>
            <div className="user-details-row">
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/email.png"
                alt="email"
              />
              <input
                className="input-text-field"
                type="text"
                placeholder="email"
                value={registration.email ? registration.email : ""}
                name="email"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>

            {/* <div className="user-details-row">
              <a
                href={registration.twitch}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/twitch.png"
                  alt="twitch"
                />
              </a>{" "}
              <input
                className="input-text-field"
                type="text"
                placeholder="twitch"
                value={registration.twitch ? registration.twitch : ""}
                name="twitch"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>

            <div className="user-details-row">
              <a
                href={registration.twitter}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/twitter.jpg"
                  alt="twitter"
                />
              </a>
              <input
                className="input-text-field"
                type="text"
                placeholder="twitter"
                value={registration.twitter ? registration.twitter : ""}
                name="twitter"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>

            <div className="user-details-row">
              <a
                href={registration.youtube}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/youtube.png"
                  alt="youtube"
                />
              </a>
              <input
                className="input-text-field"
                type="text"
                placeholder="youtube"
                value={registration.youtube ? registration.youtube : ""}
                name="youtube"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div> */}
          </div>
          <div className="column">
            <div className="user-details-row">
              <a
                href={`https://aoe2.net/#aoe2de-profile-${registration.aoe2ProfileId}`}
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                  alt="AoE2 Net"
                />{" "}
              </a>
              <input
                className="input-text-field"
                type="text"
                placeholder="AoE2net"
                value={
                  registration.aoe2ProfileId ? registration.aoe2ProfileId : ""
                }
                name="aoe2ProfileId"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
            <div className="user-details-row">
              <div>
                <p>
                  <u>ELO en el momento del registro</u>
                  <br />
                  ELO registro: {registration.eloRegistry}
                  <br />
                  ELO medio: {registration.eloAvg}
                </p>
              </div>
            </div>
          </div>
          <div className="column">
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={cond50games}
                name="cond_50games"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿Ha jugado 50 games?
            </p>
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={cond10gamesLastMonth}
                name="cond_10games_lastmonth"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿Ha jugado 10 games en el último mes?
            </p>
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={cond3months}
                name="cond_3months"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿La cuenta tiene más de 3 meses de antigüedad?
            </p>
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={condban}
                name="cond_bans"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿Está sancionado de otra temporada?
            </p>
          </div>
        </div>
        <div className="row">
          <div className="column-1"></div>
          <div className="column">
            <div className="user-details-row-2">
              <span>Comentarios T6: </span>

              <textarea
                className="input-text-field-large"
                type="text"
                placeholder="Comentarios T6"
                value={registration.comments ? registration.comments : ""}
                name="comments"
                readOnly={true}
              />
            </div>
            <div className="user-details-row-2">
              <span>Comentarios: </span>
              <textarea
                className="input-text-field-large"
                type="text"
                placeholder="Comentarios"
                value={
                  registration.seasonInfo.filter(
                    (s) => s.seasonId === current_season
                  )[0].comments
                    ? registration.seasonInfo.filter(
                        (s) => s.seasonId === current_season
                      )[0].comments
                    : ""
                }
                name="comments"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
          </div>
        </div>
        <div className="row">
          <div className="reg-buttons">
            {saveChangesButton ? (
              <div className="btn" onClick={() => saveRegister(registration)}>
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
              className={`registry reg-pend ${
                registration.seasonInfo.filter(
                  (s) => s.seasonId === current_season
                )[0].status === NEW_USER
                  ? "selected"
                  : ""
              }`}
              onClick={(event) =>
                handleRegStatusChange(event, registration, NEW_USER)
              }
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_pending.png"
                alt="pending"
              />
            </span>

            <span
              className={`registry reg-prog ${
                registration.seasonInfo.filter(
                  (s) => s.seasonId === current_season
                )[0].status === REV_IN_PROGRESS
                  ? "selected"
                  : ""
              }`}
              onClick={(event) =>
                handleRegStatusChange(event, registration, REV_IN_PROGRESS)
              }
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_in-progress.png"
                alt="in progress"
              />
            </span>

            <span
              className={`registry reg-acep ${
                registration.seasonInfo.filter(
                  (s) => s.seasonId === current_season
                )[0].status === APPROBED
                  ? "selected"
                  : ""
              }`}
              onClick={(event) =>
                handleRegStatusChange(event, registration, APPROBED)
              }
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_approbed.png"
                alt="approbed"
              />
            </span>

            <span
              className={`registry reg-reje ${
                registration.seasonInfo.filter(
                  (s) => s.seasonId === current_season
                )[0].status === REJECTED
                  ? "selected"
                  : ""
              }`}
              onClick={(event) =>
                handleRegStatusChange(event, registration, REJECTED)
              }
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_rejected.png"
                alt="rejected"
              />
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
                key={`${registration.userId}-clan-icon-${clan.id}`}
                onClick={() => selectClan(clan.id)}
              >
                <img
                  src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${clan.image}`}
                  alt={clan.name}
                />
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
    width: 250%;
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

  /* Selector clanes */
  .hide-clan-selector {
    display: none;
  }

  .row-clan-selector {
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

  .reg-elo {
    margin-top: 1rem;
  }

  a:hover {
    color: var(--clr-primary);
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

    .input-text-field-large {
      width: 90%;
    }
  }
`;

export default RegistrationsItem;
