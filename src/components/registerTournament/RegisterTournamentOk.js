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
import { api_v3_user_detail_update } from "../../utils/constants";

const RegisterTournamentOk = ({ tournamentId }) => {
  const { user, accessToken, refreshUser } = useNavContext();
  const [userInfo, setUserInfo] = useState(user);
  const [aoe2ProfileId, setAoe2ProfileId] = useState();
  const [dataComplete, setDataComplete] = useState(false);

  useEffect(() => {
    if (userInfo) {
      if (userInfo.aoe2ProfileId) {
        setAoe2ProfileId(userInfo.aoe2ProfileId);
      }
    }
  }, [userInfo]);

  const saveUserData = async () => {
    var access_token = accessToken || localStorage.getItem("access_token");
    if (!access_token) {
      console.error(`saveUserData -> it's necessary be loged`);
      return false;
    }
    const config = {
      headers: { Authorization: `Bearer ${access_token}` },
    };
    var data = { ...userInfo, aoe2ProfileId: aoe2ProfileId };
    const response = await axios.post(
      api_v3_user_detail_update(),
      data,
      config
    );

    if (response.status === 200) {
      await refreshUser();
      setUserInfo({ ...userInfo, aoe2ProfileId: aoe2ProfileId });
      setDataComplete(true);
    }
  };

  if (!userInfo) {
    return (
      <Wrapper>
        <div className="container">
          <video
            className="background-video"
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/videos/home-video-t7_v2.mp4"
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
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/videos/home-video-t7_v2.mp4"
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
            <p>Necesitamos que nos proporciones tu id de AoE2:</p>
            <input
              className="input-text-field-small"
              type="text"
              placeholder="AoE2 ProfileId"
              value={aoe2ProfileId || ""}
              name="aoe2 ProfileId"
              onChange={(event) => setAoe2ProfileId(event.target.value)}
            />
            <p className="more-help">
              ¿No sabes como hacerlo? Es muy sencillo. Ve a{" "}
              <a
                href="https://www.aoe2insights.com/"
                target="_blank"
                rel="noreferrer"
              >
                aoe2insights.com
              </a>
              , busca tu perfil y copia el numero que aparece en la url (algo
              como esto: https://www.aoe2insights.com/user/
              <span style={{ color: "var(--clr-yellow-dark)" }}>6956546</span>/)
            </p>
            {aoe2ProfileId ? (
              <button
                className="btn space-around"
                onClick={() => saveUserData()}
              >
                Guardar cambios
              </button>
            ) : (
              ""
            )}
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
          src="https://alexocampos.github.io/liga-espanhola-aoe2-static/videos/home-video-t7_v2.mp4"
          muted
          autoPlay
          preload="auto"
          loop
          type="video/mp4"
        ></video>
      </div>

      <Content>
        <div className="info">
          <h2>Estás inscrito!! {register_ok_title}</h2>
          <p>{register_ok_description_part_01}</p>
          <p>{register_ok_description_part_02}</p>
          <Link to={"/"}>
            <button className="btn space-around">Volver a la Home</button>
          </Link>
        </div>
      </Content>
    </Wrapper>
  );
};

const Wrapper = styled.section`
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
  margin-top: 25vh;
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

  .more-help {
    font-size: 1rem;
    margin-top: 1.5rem;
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

export default RegisterTournamentOk;
