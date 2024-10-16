import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import axios from "axios";
import { FaArrowAltCircleRight } from "react-icons/fa";
import {
  register_ok_redirect_uri,
  api_v3_user_register_tournament,
  season_id,
  current_background_video,
  current_tournament,
  api_v3_get_tournament_by_id,
  api_v3_player_register_streamer,
} from "../utils/constants";
import { useNavContext } from "../context/nav_context";
import { Link } from "react-router-dom";
import { Loading, RegisterStreamerTournamentOk } from "../components";

axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";

const RegisterStreamerTournamentPage = () => {
  const { tournamentId } = useParams();
  const { user } = useNavContext();
  const [step, setStep] = useState(1);
  const [discordUrl, setDiscordUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [registerCompleted, setRegisterCompleted] = useState(false);
  const [error, setError] = useState();
  const { accessToken } = useNavContext();
  const [tournament, setTournament] = useState({});
  const [registersClosed, setRegistersClosed] = useState(false); // TODO: hacerlo en función del estado del torneo
  const [registerAsStreamer, setRegisterAsStreamer] = useState(false); // Nuevo estado para registro como streamer

  useEffect(() => {
    var url = new URL(
      "https://discord.com/api/oauth2/authorize?client_id=1042112312074588230&response_type=code&scope=identify%20email%20connections%20guilds%20guilds.join"
    );
    var search_params = url.searchParams;
    search_params.append("redirect_uri", register_ok_redirect_uri());
    search_params.append("state", tournamentId);
    url.search = search_params.toString();
    var new_url = url.toString();
    setDiscordUrl(new_url);
    console.log(new_url);
  }, []);

  useEffect(() => {
    const loadDivisions = async () => {
      const url = api_v3_get_tournament_by_id(current_tournament);

      try {
        const response = await axios.get(url);
        if (response.status === 200) {
          setTournament(response.data);
          if (tournament.status === "registers") {
            setRegistersClosed(false);
          }
          return true;
        } else {
          console.log(`(${response.status}) response: ${response.data}`);
          return false;
        }
      } catch (error) {
        return false;
      }
    };

    loadDivisions();
  }, []);

  // Nueva función para registro como streamer
  const registerAsStreamerInTournament = async () => {
    setLoading(true);
    setError("");
    setRegisterCompleted(false);
    try {
      var access_token = accessToken || localStorage.getItem("access_token");
      const config = {
        headers: { Authorization: `Bearer ${access_token}` },
      };

      const response = await axios.post(
        api_v3_player_register_streamer(tournamentId),
        {}, // no body
        config
      );
      if (response.status === 202) {
        console.log("User registered as streamer");
        setError("");
        setRegisterCompleted(true);
      }
    } catch (error) {
      console.log("Error registering streamer");
      setError("Error al registrar el streamer. Inténtalo de nuevo.");
      setRegisterCompleted(false);
    }

    setLoading(false);
  };

  if (registersClosed) {
    return (
      <Wrapper>
        <div className="container">
          <video
            className="background-video"
            src={current_background_video}
            muted
            autoPlay
            preload="auto"
            loop
            type="video/mp4"
          ></video>
        </div>
        <Content>Las inscripciones a este torneo están cerradas.</Content>
      </Wrapper>
    );
  }

  if (error) {
    return (
      <Wrapper>
        <div className="container">
          <video
            className="background-video"
            src={current_background_video}
            muted
            autoPlay
            preload="auto"
            loop
            type="video/mp4"
          ></video>
        </div>

        <Content>
          <div className="info">
            <p>{error}</p>
            <span
              className="btn"
              onClick={() => registerAsStreamerInTournament()}
            >
              Registrarme como streamer
            </span>
          </div>
        </Content>
      </Wrapper>
    );
  }

  if (
    user &&
    ((user.tournamentHistory &&
      user.tournamentHistory.filter(
        (t) => t.tournamentId === tournamentId && t?.isStreamer === true
      ).length > 0) ||
      registerCompleted)
  ) {
    return <RegisterStreamerTournamentOk tournamentId={tournamentId} />;
  }

  if (loading) {
    return (
      <Wrapper>
        <div className="container">
          <video
            className="background-video"
            src={current_background_video}
            muted
            autoPlay
            preload="auto"
            loop
            type="video/mp4"
          ></video>
        </div>

        <Content>
          <div className="info">
            <Loading />
          </div>
        </Content>
      </Wrapper>
    );
  }

  // If user is logged, register in tournament
  if (user) {
    return (
      <Wrapper>
        <div className="container">
          <video
            className="background-video"
            src={current_background_video}
            muted
            autoPlay
            preload="auto"
            loop
            type="video/mp4"
          ></video>
        </div>

        <Content>
          <div className="info">
            <p>¿Quieres ser streamer de la LEA? Apúntate!</p>
            <span
              className="btn"
              onClick={() => registerAsStreamerInTournament()}
            >
              Inscríbeme como streamer
            </span>
          </div>
        </Content>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="container">
        <video
          className="background-video"
          src={current_background_video}
          muted
          autoPlay
          preload="auto"
          loop
          type="video/mp4"
        ></video>
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  .registers {
    text-decoration: underline;
    transition: 0.5ms;
  }

  .registers a:hover {
    color: var(--clr-primary-light-2);
  }

  .container {
    width: 100%;
    height: 88vh;
    position: absolute;
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .background-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -10;
    position: absolute;
  }
`;

const Content = styled.div`
  width: 100%;
  height: 50vh;
  margin-top: 10vh;
  margin-bottom: 25vh;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  align-items: center;
  position: absolute;
  font-size: 1.5rem;

  .info {
    margin-left: 2rem;
    margin-right: 2rem;
    background-color: var(--black-transparency);
    padding: 2rem;
  }

  a:hover {
    color: var(--clr-grey-1);
  }

  img {
    width: 55vw;
    margin-bottom: 2rem;
  }

  .icon {
    cursor: pointer;
  }

  .register-options {
    display: flex;
    flex-direction: row;
    justify-content: center;
  }
  .options-center {
  }
  .options-right {
    position: absolute;
    right: 10rem;
    font-size: 1rem;
    text-decoration: underline;
    text-align: right;

    p {
      cursor: pointer;
    }
  }

  @media (max-width: 992px) {
    padding: 1rem;

    img {
      width: 100%;
      margin-bottom: 2rem;
    }

    .register-options {
      display: flex;
      flex-direction: column;
      width: 100%;
      justify-content: center;
      align-items: center;
    }

    .options-center {
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      margin-bottom: 2rem;
    }

    .options-right {
      position: inherit;
      right: 1rem;
      width: 100%;
    }
  }
`;

export default RegisterStreamerTournamentPage;
