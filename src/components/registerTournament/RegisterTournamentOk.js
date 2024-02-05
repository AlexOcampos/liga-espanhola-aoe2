import React, { useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import {
  register_ok_title,
  register_ok_description_part_01,
  register_ok_description_part_02,
} from "../../utils/texts";

const RegisterTournamentOk = () => {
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

export default RegisterTournamentOk;
