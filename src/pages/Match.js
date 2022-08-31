import React, { useState, useEffect, useSearchParams } from "react";
import { Link, useParams } from "react-router-dom";
import styled from "styled-components";
import DateTimePicker from "react-datetime-picker/dist/entry.nostyle";
import axios from "axios";

import {
  MatchGame,
  Flag,
  MapDraft,
  CivDraft,
  ButtonModern,
  MatchDraft,
} from "../components";

import { seasons, match_detail_url, clans } from "../utils/constants";

const MatchPage = () => {
  const { matchId } = useParams();
  const [matchIdentifier, setMatchIdentifier] = useState(matchId);
  const [match, setMatch] = useState();
  const [seasonName, setSeasonName] = useState();
  const [divisionName, setDivisionName] = useState();
  const [matchInfoLoading, setMatchInfoLoading] = useState();
  const [matchInfoError, setMatchInfoError] = useState();
  let search = window.location.search;
  let params = new URLSearchParams(search);
  const [isAdmin, setIsAdmin] = useState(params.get("admin"));

  const [saveMatchInfoLoading, setSaveMatchInfoLoading] = useState();
  const [saveMatchInfoError, setSaveMatchInfoError] = useState();
  const [playerAClanImg, setPlayerAClanImg] = useState("");
  const [playerBClanImg, setPlayerBClanImg] = useState("");

  useEffect(() => {
    setMatchIdentifier(matchId);
    console.log(`matchId: ${matchId}`);
  }, []);

  useEffect(() => {
    async function fetchData() {
      setMatchInfoLoading(true);
      setMatchInfoError(false);
      try {
        const response = await axios.get(
          `${match_detail_url}/${matchIdentifier}`
        );
        setMatchInfoLoading(false);
        if (response.status === 200) {
          console.log(response.data);
          setMatch(response.data);
        } else {
          setMatchInfoError(true);
        }
      } catch (error) {
        setMatchInfoLoading(false);
        setMatchInfoError(true);
      }
    }
    fetchData();
  }, [matchIdentifier]);

  useEffect(() => {
    if (match) {
      var filtered_seasons = seasons.filter((s) => s.id === match.season);
      if (filtered_seasons && filtered_seasons.length > 0) {
        setSeasonName(filtered_seasons[0].name);

        var filtered_divs = filtered_seasons[0].groups.filter(
          (div) => div.id === match.division_id
        );
        if (filtered_divs && filtered_divs.length > 0) {
          setDivisionName(
            `${filtered_divs[0].name} > Grupo ${filtered_divs[0].group}`
          );
        }
      }

      // player clan images
      var clanPlayerAFil = clans.filter((c) => c.id === match.player_a_clan);
      if (clanPlayerAFil && clanPlayerAFil.length > 0) {
        setPlayerAClanImg(clanPlayerAFil[0].image);
      }
      var clanPlayerBFil = clans.filter((c) => c.id === match.player_b_clan);
      if (clanPlayerBFil && clanPlayerBFil.length > 0) {
        setPlayerBClanImg(clanPlayerBFil[0].image);
      }
    }
  }, [match]);

  const saveMatch = () => {
    async function saveMatchData() {
      setSaveMatchInfoLoading(true);
      setSaveMatchInfoError(false);
      try {
        const response = await axios.put(
          `${match_detail_url}/${matchIdentifier}`,
          match
        );
        setSaveMatchInfoLoading(false);
        if (response.status === 200) {
          console.log("Match saved");
        } else {
          setSaveMatchInfoError(true);
        }
      } catch (error) {
        setSaveMatchInfoLoading(false);
        setSaveMatchInfoError(true);
      }
    }
    saveMatchData();
  };

  if (matchInfoLoading) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">Cargando...</div>
        </Wrapper>
      </main>
    );
  }

  if (matchInfoError) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">
            Error cargando la info del partido. Contacta con los
            administradores.
          </div>
        </Wrapper>
      </main>
    );
  }

  console.log(match);

  if (!match) {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">Partido no encontrado</div>
        </Wrapper>
      </main>
    );
  }

  if (match && match.status === "HIDDEN") {
    return (
      <main>
        <Wrapper className="page section section-center">
          <div className="error">
            Listillo!!! Este partido todavía es secreto. En breve se anunciará
          </div>
        </Wrapper>
      </main>
    );
  }

  const seasonLink =
    match.season === 5 ? "/temporada-5" : `/season/${match.season}`;
  const groupLink = `/season/${match.season}/group/${match.division_id}`;

  return (
    <main>
      <Wrapper className="page section section-center">
        <article>
          <p className="breadcrumb">
            Liga Española <span className="separator">&gt;</span>{" "}
            <span>
              <Link to={seasonLink}>{seasonName}</Link>
            </span>{" "}
            <span className="separator">&gt;</span>
            <span>
              <Link to={groupLink}>{divisionName}</Link>
            </span>
            <span className="separator">&gt;</span>
            <span>
              {match.player_a_username} vs {match.player_b_username}
            </span>
          </p>

          <div className="row-2">
            <div className="flag">
              <Flag
                playerName={match.player_a_username}
                playerImg={
                  playerAClanImg
                    ? `https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${playerAClanImg}`
                    : ""
                }
                playerClan=""
                haloColor="#6bb621"
                flagColor="#6be675"
              />
            </div>

            <div className="matches">
              <h1 className="result">
                {match.status === "NOT_STARTED" ? (
                  <div>
                    {isAdmin ? (
                      <div>
                        <div>
                          <DateTimePicker
                            className="date-picker"
                            onChange={(value) => {
                              if (value) {
                                setMatch({
                                  ...match,
                                  match_date: value.toISOString(),
                                });
                              }
                            }}
                            value={
                              match.match_date && match.match_date.length > 0
                                ? new Date(match.match_date)
                                : ""
                            }
                            disabled={false}
                          />
                        </div>
                        <ButtonModern
                          text={"Guardar"}
                          link={"#"}
                          marginTop={"4rem"}
                          onClick={() => saveMatch()}
                        />
                      </div>
                    ) : (
                      <span>
                        {match.match_date
                          ? new Date(match.match_date).toLocaleString("es-ES", {
                              timeZone: "Europe/Madrid",
                            })
                          : "Pendiente fecha"}
                      </span>
                    )}
                  </div>
                ) : (
                  `${match.player_a_result} : ${match.player_b_result}`
                )}
              </h1>
            </div>

            <div className="flag">
              <Flag
                playerName={match.player_b_username}
                playerImg={
                  playerBClanImg
                    ? `https://alexocampos.github.io/liga-espanhola-aoe2-static/clans/${playerBClanImg}`
                    : ""
                }
                flagColor="#6d6d6d"
              />
            </div>
          </div>
        </article>

        <img
          className="background"
          src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/bannerE.png"
          alt="background 1"
        />
      </Wrapper>
    </main>
  );
};

const Wrapper = styled.section`
  padding: 1rem 0;

  .breadcrumb {
    display: flex;
    justify-content: flex-start;
    width: 100%;
    margin-bottom: 5rem;

    .separator {
      margin-left: 0.5rem;
      margin-right: 0.5rem;
    }
  }

  article {
    display: flex;
  }

  .row-2 {
    display: flex;
    justify-content: space-between;
    width: 100%;
  }

  .flag {
  }

  .background {
    width: 100%;
    position: absolute;
    z-index: -10;
    top: var(--header-height);
    right: 0;
    opacity: 0.5;
  }

  article {
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .opponents {
    font-size: 2rem;

    b {
      margin-right: 2.5rem;
      margin-left: 2.5rem;
      font-size: 2.5rem;
    }
  }

  .result {
    display: flex;
    justify-content: center;
    font-size: 4.5rem;

    div {
      font-size: 1.5rem;
      text-transform: none;
    }
  }
  .edit-icon {
    margin-left: 0.5rem;
    cursor: pointer;
  }

  .matches {
    display: flex;
    justify-content: center;
    flex-direction: column;
    h1 div p {
      display: flex;
      justify-content: center;
    }
  }

  /* Date Picker */
  .date-picker {
    color: var(--clr-grey-1);
    cursor: pointer;
  }

  .react-datetime-picker {
    display: inline-flex;
    position: relative;
    color: var(--clr-grey-1);
  }
  .react-datetime-picker,
  .react-datetime-picker *,
  .react-datetime-picker *:before,
  .react-datetime-picker *:after {
    -moz-box-sizing: border-box;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
  }
  .react-datetime-picker--disabled {
    background-color: #f0f0f0;
    color: var(--clr-grey-1);
  }
  .react-datetime-picker__wrapper {
    display: flex;
    flex-grow: 1;
    flex-shrink: 0;
    border: thin solid gray;
  }
  .react-datetime-picker__inputGroup {
    min-width: calc(4px + (4px * 3) + 0.54em * 6 + 0.217em * 2);
    flex-grow: 1;
    padding: 0 2px;
    cursor: pointer;
  }
  .react-datetime-picker__inputGroup__divider {
    padding: 1px 0;
    white-space: pre;
  }
  .react-datetime-picker__inputGroup__input {
    min-width: 0.54em;
    height: calc(100% - 2px);
    position: relative;
    padding: 1px;
    border: 0;
    background: none;
    font: inherit;
    box-sizing: content-box;
    -moz-appearance: textfield;
    color: var(--clr-grey-1);
    cursor: pointer;
  }
  .react-datetime-picker__inputGroup__input::-webkit-outer-spin-button,
  .react-datetime-picker__inputGroup__input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  .react-datetime-picker__inputGroup__input:invalid {
    background: rgba(255, 0, 0, 0.1);
  }
  .react-datetime-picker__inputGroup__input--hasLeadingZero {
    margin-left: -0.54em;
    padding-left: calc(1px + 0.54em);
  }
  .react-datetime-picker__inputGroup__amPm {
    font: inherit;
    -moz-appearance: menulist;
  }
  .react-datetime-picker__button {
    border: 0;
    background: transparent;
    padding: 4px 6px;
  }
  .react-datetime-picker__button:enabled {
    cursor: pointer;
  }
  .react-datetime-picker__button:enabled:hover
    .react-datetime-picker__button__icon,
  .react-datetime-picker__button:enabled:focus
    .react-datetime-picker__button__icon {
    stroke: #0078d7;
  }
  .react-datetime-picker__button:disabled .react-datetime-picker__button__icon {
    stroke: #6d6d6d;
  }
  .react-datetime-picker__button svg {
    display: inherit;
  }
  .react-datetime-picker__calendar,
  .react-datetime-picker__clock {
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 1;
  }
  .react-datetime-picker__calendar--closed,
  .react-datetime-picker__clock--closed {
    display: none;
  }
  .react-datetime-picker__calendar {
    width: 350px;
    max-width: 100vw;
  }
  .react-datetime-picker__calendar .react-calendar {
    border-width: thin;
  }
  .react-datetime-picker__clock {
    width: 200px;
    height: 200px;
    max-width: 100vw;
    padding: 25px;
    background-color: white;
    border: thin solid #a0a096;
  }
  .react-datetime-picker__clear-button svg {
    stroke: var(--clr-grey-1);
  }
  .react-datetime-picker__calendar-button svg {
    stroke: var(--clr-grey-1);
  }

  /* calendar */
  .react-calendar {
    width: 350px;
    max-width: 100%;
    background: white;
    border: 1px solid #a0a096;
    font-family: Arial, Helvetica, sans-serif;
    line-height: 1.125em;
  }
  .react-calendar--doubleView {
    width: 700px;
  }
  .react-calendar--doubleView .react-calendar__viewContainer {
    display: flex;
    margin: -0.5em;
  }
  .react-calendar--doubleView .react-calendar__viewContainer > * {
    width: 50%;
    margin: 0.5em;
  }
  .react-calendar,
  .react-calendar *,
  .react-calendar *:before,
  .react-calendar *:after {
    -moz-box-sizing: border-box;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
  }
  .react-calendar button {
    margin: 0;
    border: 0;
    outline: none;
  }
  .react-calendar button:enabled:hover {
    cursor: pointer;
  }
  .react-calendar__navigation {
    display: flex;
    height: 44px;
    margin-bottom: 1em;
  }
  .react-calendar__navigation button {
    min-width: 44px;
    background: none;
  }
  .react-calendar__navigation button:disabled {
    background-color: #f0f0f0;
  }
  .react-calendar__navigation button:enabled:hover,
  .react-calendar__navigation button:enabled:focus {
    background-color: #e6e6e6;
  }
  .react-calendar__month-view__weekdays {
    text-align: center;
    text-transform: uppercase;
    font-weight: bold;
    font-size: 0.75em;
  }
  .react-calendar__month-view__weekdays__weekday {
    padding: 0.5em;
  }
  .react-calendar__month-view__weekNumbers .react-calendar__tile {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75em;
    font-weight: bold;
  }
  .react-calendar__month-view__days__day--weekend {
    color: #d10000;
  }
  .react-calendar__month-view__days__day--neighboringMonth {
    color: #757575;
  }
  .react-calendar__year-view .react-calendar__tile,
  .react-calendar__decade-view .react-calendar__tile,
  .react-calendar__century-view .react-calendar__tile {
    padding: 2em 0.5em;
  }
  .react-calendar__tile {
    max-width: 100%;
    padding: 10px 6.6667px;
    background: none;
    text-align: center;
    line-height: 16px;
  }
  .react-calendar__tile:disabled {
    background-color: #f0f0f0;
  }
  .react-calendar__tile:enabled:hover,
  .react-calendar__tile:enabled:focus {
    background-color: #e6e6e6;
  }
  .react-calendar__tile--now {
    background: #ffff76;
  }
  .react-calendar__tile--now:enabled:hover,
  .react-calendar__tile--now:enabled:focus {
    background: #ffffa9;
  }
  .react-calendar__tile--hasActive {
    background: #76baff;
  }
  .react-calendar__tile--hasActive:enabled:hover,
  .react-calendar__tile--hasActive:enabled:focus {
    background: #a9d4ff;
  }
  .react-calendar__tile--active {
    background: #006edc;
    color: white;
  }
  .react-calendar__tile--active:enabled:hover,
  .react-calendar__tile--active:enabled:focus {
    background: #1087ff;
  }
  .react-calendar--selectRange .react-calendar__tile--hover {
    background-color: #e6e6e6;
  }

  /* Clock */
  .react-clock {
    display: block;
    position: relative;
  }
  .react-clock,
  .react-clock *,
  .react-clock *:before,
  .react-clock *:after {
    -moz-box-sizing: border-box;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
  }
  .react-clock__face {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    border: 1px solid black;
    border-radius: 50%;
  }
  .react-clock__hand {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    right: 50%;
  }
  .react-clock__hand__body {
    position: absolute;
    background-color: black;
    transform: translateX(-50%);
  }
  .react-clock__mark {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    right: 50%;
  }
  .react-clock__mark__body {
    position: absolute;
    background-color: black;
    transform: translateX(-50%);
  }
  .react-clock__mark__number {
    position: absolute;
    left: -40px;
    width: 80px;
    text-align: center;
  }
  .react-clock__second-hand__body {
    background-color: red;
  }
`;
export default MatchPage;
