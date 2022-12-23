import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { ButtonModern, Calendar } from "../components";
import { Parallax, ParallaxLayer } from "@react-spring/parallax";
import { TfiAngleDown } from "react-icons/tfi";
import { eventsT6 } from "../utils/constants";

const HomePage = () => {
  return (
    <Wrapper>
      <Parallax pages={3.5} style={{ top: "10vh", left: "0", height: "90vh" }}>
        <ParallaxLayer offset={0} speed={1.5}>
          <div className="container">
            <video
              className="background-video"
              src="https://static.vecteezy.com/system/resources/previews/005/160/760/mp4/orange-cloud-smoke-fire-sparks-rising-up-free-video.mp4"
              muted
              autoPlay
              preload="auto"
              loop
              type="video/mp4"
            ></video>
          </div>
        </ParallaxLayer>
        <ParallaxLayer offset={0} speed={2.5}>
          <div className="container">
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_loto_t6.png"
              alt="logo liga española AoE2"
              style={{
                marginTop: "10vh",
                width: "40vh",
              }}
              className="logo fade-slide-down-opacity-4"
            />
          </div>
        </ParallaxLayer>
        <ParallaxLayer
          offset={0.99}
          speed={0.5}
          style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            flexDirection: "column",
          }}
        >
          <h1 className="special-title shake">Hemos vuelto!!!!</h1>
          <h3>
            La T6 viene cargada de novedades así que no te lo pienses más y....
          </h3>
          <div className="links">
            <ButtonModern
              text="APÚNTATE!"
              link="/hall-of-fame"
              marginTop="0.8rem"
              marginBottom="0.8rem"
              fontSize="1.8em"
            />
          </div>
          <MoreNews>
            <div className="bounce">
              <TfiAngleDown size={42} />
            </div>
          </MoreNews>
        </ParallaxLayer>
        <ParallaxLayer
          offset={1.5}
          speed={0.5}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            backgroundColor: "var(--clr-grey-1)",
            flexDirection: "column",
          }}
        >
          <h1 className="dark-special-title">Calendario</h1>
          <Calendar events={eventsT6} filterEvents={false} />
        </ParallaxLayer>
        <ParallaxLayer
          offset={2.5}
          speed={0.5}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            flexDirection: "column",
          }}
        >
          <h1 className="dark-special-title">Pool de mapas</h1>
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/map_pool_t5.png"
            alt="pool mapas"
            style={{ width: "80%" }}
          />
        </ParallaxLayer>
      </Parallax>
    </Wrapper>
  );
};

const Wrapper = styled.main`
  margin-top: 10vh;
  background-color: var(--clr-red-light);

  .container {
    width: 100%;
    height: 100vh;
    position: absolute;
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .logo {
    width: 20rem;
  }
  .background-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -10;
    position: absolute;
  }
`;

const MoreNews = styled.div`
  position: relative;
  bottom: 0;
`;

export default HomePage;
