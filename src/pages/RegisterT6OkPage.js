import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";
import { register_url, redirect_uri, update_user } from "../utils/constants";
import {
  register_ok_title,
  register_ok_description_part_01,
  register_ok_description_part_02,
} from "../utils/texts";
import { useLocation, Link } from "react-router-dom";
import { Loading, InputFieldText, ButtonModern } from "../components";

import { useNavContext } from "../context/nav_context";

const RegisterT6OkPage = () => {
  axios.defaults.headers.post["Access-Control-Allow-Origin"] = "*";
  const location = useLocation();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [playerDataReviewed, setPlayerDataReviewed] = useState(false);
  const [player, setPlayer] = useState();

  const { accessToken, setAuthTokens } = useNavContext();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setCode(params.get("code"));
    if (!params.get("code")) {
      setError("¿Has iniciado sesión correctamente en Discord?");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const registerUser = async () => {
      if (code.length > 0) {
        setLoading(true);
        setError(false);

        // Append "code" to register URL
        console.log(register_url);
        var new_url = new URL(register_url.toString());
        let params = new URLSearchParams(new_url.search);
        params.set("code", code);
        params.set("redirectUri", redirect_uri);
        new_url.search = params.toString();

        console.log(new_url.toString());

        // Register Player
        try {
          const response = await axios.get(new_url.toString());
          console.log(response);
          if (response.status === 200) {
            setPlayer(response.data);
            console.log(response.data); // DEBUG
            setAuthTokens(
              response.data.access_token,
              response.data.access_token
            );
            setLoading(false);
          }
        } catch (error) {
          if (error.response.status > 500) {
            setError(`Se ha producido un error en el registro (code=${4})`);
          } else if (error.response.status === 409) {
            setError("");
            setAlreadyRegistered(true);
            setLoading(false);
          } else {
            setError(`Se ha producido un inesperado (code=UNKNOW)`);
          }
          setLoading(false);
        }
      }
    };

    registerUser();
  }, [code]);

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    console.log(`name: ${name} | value: ${value}`);

    if (name === "aoe2ProfileId") {
      // TODO: validar que el AoE2profileId es correcto
    }

    setPlayer({ ...player, [name]: value });
  };

  const updatePlayer = async () => {
    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${accessToken}` },
      };
      const response = await axios.put(update_user, player, config);
      if (response.status === 200) {
        console.log("User updated");
      }
    } catch (error) {
      console.log("error registering user");
      setError(
        "Error actualizando datos del usuario. Tu usuario ha sido registrado de todas formas."
      );
    }

    setLoading(false);
    setPlayerDataReviewed(true);
  };

  return (
    <Wrapper>
      <div className="container">
        <video
          className="background-video"
          src="https://alexocampos.github.io/liga-espanhola-aoe2-static/videos/home-video-t6.mp4"
          muted
          autoPlay
          preload="auto"
          loop
          type="video/mp4"
        ></video>
      </div>
      <Content>
        {loading ? <Loading /> : ""}
        {error ? (
          <div className="info">
            <h2>ERROR EN EL REGISTRO</h2>
            <p>{error}</p>
            <Link to={"/register"}>
              <button className="btn space-around">Reintentar registro</button>
            </Link>
            <p className="more-help">
              <i>
                Si sigues teniendo problemas ponte en contacto con los
                organizadores por discord.
              </i>
            </p>
          </div>
        ) : (
          ""
        )}
        {/* {alreadyRegistered ? (
          <div className="info">
            <h2>USUARIO REGISTRADO</h2>
            <p>El usuario está registrado para la T7</p>
            <Link to={"/"}>
              <button className="btn space-around">Volver a la Home</button>
            </Link>
          </div>
        ) : (
          ""
        )} */}
        {!loading && !error && !playerDataReviewed && player ? (
          <div>
            <h2>Enhorabuena! Ya estás registrado!</h2>
            <p>Revisa que todos los datos estén correctos por favor:</p>
            <InputFieldText
              id={"username"}
              name={"username"}
              title={"username"}
              onChange={handleChange}
              value={player.username}
              readonly={false}
            />
            <InputFieldText
              id={"discordUsername"}
              name={"discordUsername"}
              title={"Discord Username"}
              onChange={handleChange}
              value={player.discordUsername}
              readonly={true}
            />

            <InputFieldText
              id={"aoe2ProfileId"}
              name={"aoe2ProfileId"}
              title={"AoE2 ProfileId"}
              onChange={handleChange}
              value={player.aoe2ProfileId}
              readonly={false}
            />
            {player.aoe2ProfileId &&
            player.aoe2ProfileId.length > 0 &&
            player.username &&
            player.username.length > 0 ? (
              <ButtonModern
                text="Confirmar datos"
                marginLeft="2rem"
                fontSize="0.8em"
                onClick={updatePlayer}
              />
            ) : (
              ""
            )}
          </div>
        ) : (
          ""
        )}
        {!loading && !error && !alreadyRegistered && playerDataReviewed ? (
          <div className="info">
            <h2>{register_ok_title}</h2>
            <p>{register_ok_description_part_01}</p>
            <p>{register_ok_description_part_02}</p>
            <Link to={"/"}>
              <button className="btn space-around">Volver a la Home</button>
            </Link>
          </div>
        ) : (
          ""
        )}
      </Content>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  .container {
    width: 100%;
    height: 88vh;
    position: absolute;
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
    z-index: -1;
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
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 70vh;

  .more-help {
    margin-top: 6rem;
    font-size: 0.8rem;
  }
`;

export default RegisterT6OkPage;
