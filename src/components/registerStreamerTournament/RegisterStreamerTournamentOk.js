import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { useNavContext } from "../../context/nav_context";
import {
  register_ok_title,
  register_ok_description_part_01,
  register_ok_description_part_02,
} from "../../utils/texts";
import {
  api_v3_user_detail_update,
  api_v3_list_of_clans,
  discordUrl,
  current_background_video,
} from "../../utils/constants";

const RegisterStreamerTournamentOk = ({ tournamentId }) => {
  const { user, accessToken, refreshUser } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);
  const [dataComplete, setDataComplete] = useState(false);

  // Inicializamos los campos twitchUrl y youtubeUrl basados en la info de socialMedia
  const socialMediaInfo = userInfo?.socialMedia || [];
  const twitchInfo = socialMediaInfo.find((sm) => sm.platform === "twitch");
  const youtubeInfo = socialMediaInfo.find((sm) => sm.platform === "youtube");

  const [twitchUrl, setTwitchUrl] = useState(twitchInfo?.link || "");
  const [youtubeUrl, setYoutubeUrl] = useState(youtubeInfo?.link || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Actualizar la información del usuario
  const handleUpdateUserDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const access_token = accessToken || localStorage.getItem("access_token");
      const config = {
        headers: { Authorization: `Bearer ${access_token}` },
      };

      const socialMedia = [
        {
          platform: "twitch",
          link: twitchUrl,
        },
        {
          platform: "youtube",
          link: youtubeUrl,
        },
      ];
      const updatedData = {
        ...userInfo,
        socialMedia: socialMedia,
      };

      const response = await axios.post(
        api_v3_user_detail_update(),
        updatedData,
        config
      );

      if (response.status === 200) {
        console.log("User details updated");
        refreshUser(); // Para refrescar la información del usuario
        setDataComplete(true);
      }
    } catch (err) {
      console.error("Error updating user details", err);
      setError(
        "Hubo un error al actualizar los datos. Por favor, intenta nuevamente."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!userInfo) {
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
            <h2>REGISTRADO, PERO...</h2>
            <Link to={`/register/tournament/${tournamentId}`}>
              <button className="btn space-around">Reintentar registro</button>
            </Link>
            <p className="more-help">
              <i>
                Estás registrado en el torneo, pero es posible que nos falte
                algún dato ya que hemos tenido un problema validando tus datos.
                En los próximos días la organización revisará tus datos y si
                falta algo nos pondremos en contacto contigo. Si no te decimos
                nada, todo está bien.
              </i>
            </p>
          </div>
        </Content>
      </Wrapper>
    );
  }

  if (!dataComplete) {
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
            <h2>Revisa tus datos:</h2>

            {/* Inputs para Twitch y YouTube */}
            <label htmlFor="twitch">Twitch URL (opcional):</label>
            <input
              className="input-text-field-big"
              type="text"
              id="twitch"
              placeholder="https://www.twitch.tv/mi_canal"
              value={twitchUrl}
              onChange={(e) => setTwitchUrl(e.target.value)}
            />
            <label htmlFor="youtube">YouTube URL (opcional):</label>
            <input
              className="input-text-field-big"
              type="text"
              id="youtube"
              placeholder="https://www.youtube.com/mi_canal"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
            />

            {error && <p className="error">{error}</p>}
            <button
              className="btn"
              onClick={handleUpdateUserDetails}
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar y completar registro"}
            </button>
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

      <Content>
        <div className="info">
          <h2>Estás inscrito!!</h2>
          <p>
            Muchas gracias! Acuérdate de apuntar en los partidos que vas a
            stremear para que llegue a todos.
          </p>
          <Link to={"/"}>
            <button className="btn space-around">Volver a la Home</button>
          </Link>
        </div>
      </Content>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  .rrss {
    width: 2rem;
    height: 2rem;
    cursor: pointer;
    margin: 0.5rem;
  }
  h4 {
    margin-top: 3rem;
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

  .info-user-field {
    cursor: pointer;
    width: 12rem;
    display: flex;
    align-items: center;
    margin: 1rem;
    img {
      width: 6rem;
    }
    a,
    span {
      margin-left: 0.3rem;
      font-size: 1rem;
    }
  }
  .info-user-field:hover {
    filter: blur(1px);
  }
`;

const Content = styled.div`
  width: 100%;
  height: 50vh;
  margin-top: 2vh;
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
    display: flex;
    flex-direction: column;

    label {
      margin-top: 2rem;
      margin-bottom: 1.2rem;
    }

    button {
      margin-top: 2.5rem;
    }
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

  .more-help {
    font-size: 1rem;
    margin-top: 1.5rem;
    a {
      color: var(--clr-primary-light-2);
    }
    a:hover {
      color: var(--clr-primary-light-4);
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

const Warning = styled.div`
  background-color: crimson;
  color: white;
  padding: 1rem;
  margin-top: 1rem;
`;

export default RegisterStreamerTournamentOk;
