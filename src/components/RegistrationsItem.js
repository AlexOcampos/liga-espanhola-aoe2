import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";
import { useRegistrationsContext } from "../context/registrations_context";
import { clans, update_registrations_url } from "../utils/constants";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

const RegistrationsItem = ({ registration }) => {
  const { updateRegistration, handleChange } = useRegistrationsContext();
  const clan = clans.filter((clan) => clan.id === registration.clan);
  const { image: imageClan, name: nameClan } = clan[0];
  const [image, setImage] = useState(imageClan);
  const [name, setName] = useState(nameClan);
  const [showClanSelector, setShowClanSelector] = useState(false);
  const [saveChangesButton, setSaveChangesButton] = useState(false);
  const [saveBtnInProgress, setSaveBtnInProgress] = useState(false);
  const [saveBtnDone, setSaveBtnDone] = useState(false);
  const [saveBtnError, setSaveBtnError] = useState(false);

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
    handleChange(event, registration);
  };

  const handleRegStatusChange = (event, registration, status) => {
    setSaveChangesButton(true);
    let e = { target: {} };
    e.target.name = "reg_status";
    e.target.value = status;
    handleChange(e, registration);
  };

  const get_country_image = (country_selector) => {
    var temp_country_image = "";
    if (country_selector === 0) {
      temp_country_image = "country_spain.png";
    } else if (country_selector === 1) {
      temp_country_image = "country_spain_moved.png";
    } else {
      temp_country_image = "country_guest.png";
    }
    return `https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/${temp_country_image}`;
  };
  const get_country_name = (country_selector) => {
    return country_selector === 0
      ? "Soy residente en España"
      : country_selector === 1
      ? "Soy español desplazado"
      : "Soy un invitado";
  };
  const selectClan = (clanId) => {
    console.log(`clanId: ${clanId}`);
    const clan = clans.filter((clan) => clan.id === clanId);
    const { image: imageClan, name: nameClan } = clan[0];

    setImage(imageClan);
    setName(nameClan);

    setSaveChangesButton(true);
    updateRegistration({ ...registration, clan: clanId });
    setShowClanSelector(false);
  };

  const saveRegister = async (registration) => {
    setSaveBtnInProgress(true);
    const url = update_registrations_url;
    try {
      console.log(`Saving....: ${registration.username}`);
      console.log(registration);
      const response = await axios.put(url, registration);
      if (response.status === 200) {
        setSaveBtnInProgress(false);
        setSaveBtnError(false);
        setSaveBtnDone(true);
        return true;
      } else {
        setSaveBtnInProgress(false);
        setSaveBtnDone(false);
        setSaveBtnError(true);
        console.log(`(${response.status}) response: ${response.data}`);
        return false;
      }
    } catch (error) {
      setSaveBtnInProgress(false);
      setSaveBtnDone(false);
      setSaveBtnError(true);
      return false;
    }
  };

  const country_image = get_country_image(registration.country_selector);
  const country_explanation = get_country_name(registration.country_selector);

  return (
    <Wrapper>
      <div className="register">
        {registration.time_created || registration.time_updated ? (
          <div className="row">
            {registration.time_created ? (
              <div className="column">
                <p>Registrado: {registration.time_created}</p>
              </div>
            ) : (
              ""
            )}
            {registration.time_updated ? (
              <div className="column">
                <p>Actualizado: {registration.time_updated}</p>
              </div>
            ) : (
              ""
            )}
            {registration.register_ip ? (
              <div className="column">
                <p>
                  IP: {registration.register_ip} (
                  <a
                    href="https://nordvpn.com/es/ip-lookup/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Geolocalizar
                  </a>
                  )
                </p>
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
            {registration.clan_other_name ? (
              <p>{registration.clan_other_name}</p>
            ) : (
              ""
            )}
          </div>
          <div className="column">
            <div className="user-details">
              <span>{registration.username}</span>
              <img
                src={country_image}
                alt={country_explanation}
                title={country_explanation}
              />
            </div>
            <div className="user-details-row">
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/discord_color.jpg"
                alt="discord"
              />{" "}
              <input
                className="input-text-field"
                type="text"
                placeholder="discord"
                name="discord"
                value={registration.discord ? registration.discord : ""}
                onChange={(event) => handleRegChange(event, registration)}
              />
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

            <div className="user-details-row">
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
            </div>
          </div>
          <div className="column">
            <div className="user-details-row">
              <a href={registration.aoe2net_principal}>
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                  alt="AoE2 Net"
                />{" "}
              </a>
              <input
                className="input-text-field"
                type="text"
                placeholder="AoE2net principal"
                value={
                  registration.aoe2net_principal
                    ? registration.aoe2net_principal
                    : ""
                }
                name="aoe2net_principal"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>

            <div className="user-details-row">
              <a href={registration.aoe2net_secondary_1}>
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                  alt="AoE2 Net"
                />{" "}
              </a>
              <input
                className="input-text-field"
                type="text"
                placeholder="AoE2net secondary 1"
                value={
                  registration.aoe2net_secondary_1
                    ? registration.aoe2net_secondary_1
                    : ""
                }
                name="aoe2net_secondary_1"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>

            <div className="user-details-row">
              <a href={registration.aoe2net_secondary_2}>
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                  alt="AoE2 Net"
                />{" "}
              </a>
              <input
                className="input-text-field"
                type="text"
                placeholder="AoE2net secondary 2"
                value={
                  registration.aoe2net_secondary_2
                    ? registration.aoe2net_secondary_2
                    : ""
                }
                name="aoe2net_secondary_2"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
          </div>
          <div className="column">
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={registration.cond_50games ? true : false}
                name="cond_50games"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿Ha jugado 50 games?
            </p>
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={
                  registration.cond_10games_lastmonth ? true : false
                }
                name="cond_10games_lastmonth"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿Ha jugado 10 games en el último mes?
            </p>
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={registration.cond_3months ? true : false}
                name="cond_3months"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿La cuenta tiene más de 3 meses de antigüedad?
            </p>
            <p className="reg-condition">
              <input
                type="checkbox"
                defaultChecked={registration.cond_bans ? true : false}
                name="cond_bans"
                onChange={(event) => handleRegChange(event, registration)}
              />{" "}
              ¿Está sancionado de otra temporada?
            </p>
            <div className="reg-elo">
              <label htmlFor="elo_registry">Elo Actual:</label>
              <input
                id="elo_registry"
                className="input-text-field"
                type="text"
                placeholder="ELO actual"
                value={
                  registration.elo_registry ? registration.elo_registry : ""
                }
                name="elo_registry"
                onChange={(event) => handleRegChange(event, registration)}
              />
              <br />
              <label htmlFor="elo_avg">Elo Medio:</label>
              <input
                id="elo_avg"
                className="input-text-field"
                type="text"
                placeholder="ELO medio"
                value={registration.elo_avg ? registration.elo_avg : ""}
                name="elo_avg"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
          </div>
        </div>
        <div className="row">
          <div className="column-1"></div>
          <div className="column">
            <div className="user-details-row-2">
              <span>Comentarios: </span>
              <textarea
                className="input-text-field-large"
                type="text"
                placeholder="Comentarios"
                value={registration.comments ? registration.comments : ""}
                name="comments"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
          </div>
          <div className="column">
            <div className="user-details-row-2">
              <span>División T4: </span>
              <input
                className="input-text-field"
                type="text"
                placeholder="Division T4"
                value={registration.division_t4 ? registration.division_t4 : ""}
                name="division_t4"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
            <div className="user-details-row-2">
              <span>Seed T4: </span>
              <input
                className="input-text-field"
                type="text"
                placeholder="Seed T4"
                value={registration.seed_t4 ? registration.seed_t4 : ""}
                name="seed_t4"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
            <div className="user-details-row-2">
              <span>Posición T4: </span>
              <input
                className="input-text-field"
                type="text"
                placeholder="position T4"
                value={registration.position_t4 ? registration.position_t4 : ""}
                name="position_t4"
                onChange={(event) => handleRegChange(event, registration)}
              />
            </div>
          </div>
          <div className="column">
            <div className="user-details-row-2">
              <span>Seed T5: </span>
              <input
                className="input-text-field"
                type="text"
                placeholder="Seed T5"
                value={registration.seed_t5 ? registration.seed_t5 : ""}
                name="seed_t5"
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
                registration.reg_status === 1 ? "selected" : ""
              }`}
              onClick={(event) => handleRegStatusChange(event, registration, 1)}
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_pending.png"
                alt="pending"
              />
            </span>

            <span
              className={`registry reg-prog ${
                registration.reg_status === 4 ? "selected" : ""
              }`}
              onClick={(event) => handleRegStatusChange(event, registration, 4)}
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_in-progress.png"
                alt="pending"
              />
            </span>

            <span
              className={`registry reg-acep ${
                registration.reg_status === 2 ? "selected" : ""
              }`}
              onClick={(event) => handleRegStatusChange(event, registration, 2)}
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_approbed.png"
                alt="pending"
              />
            </span>

            <span
              className={`registry reg-reje ${
                registration.reg_status === 3 ? "selected" : ""
              }`}
              onClick={(event) => handleRegStatusChange(event, registration, 3)}
            >
              <img
                className="rss-icon"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_rejected.png"
                alt="pending"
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
                key={`${registration.id}-clan-icon-${clan.id}`}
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
    width: 90%;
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
    .reg-buttons {
      display: flex;
      justify-content: center;
      align-items: center;
    }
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
`;

export default RegistrationsItem;
