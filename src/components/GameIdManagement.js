import React from "react";
import styled from "styled-components";
import { TfiCheck, TfiAlert } from "react-icons/tfi";

const GameIdManagement = ({ matchInfo }) => {
  return (
    <Wrapper>
      <p className="infoBox" style={{ display: "none" }}>
        Por favor en cuanto creéis la sala poned el id de partida aquí.
      </p>
      <div className="explanation" style={{ display: "none" }}>
        ¿Por qué necesitamos esta info?
        <ul>
          <li>
            Intentar obtener de forma automática toda la información de la
            partida a través de aoe2.net
          </li>
          <li>Descargar las recs cuando hayan acabado las partidas</li>
          <li>
            Info para los <u>casters</u> que podrán espectar la partida mientras
            se juega.
          </li>
        </ul>
      </div>
      <h5>Orden de juego de las partidas:</h5>

      <div className="game">
        <div className="map">HM {matchInfo.playerAusername}</div>
        <div className="map">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_arabia.png"
            alt="arabia"
          />
        </div>
        <input
          className="input-text-field-big"
          type="text"
          placeholder="aoe2de://x/xxxxxxxxxxx"
          value={matchInfo.mapDraft ? matchInfo.mapDraft : ""}
          onChange={(event) => console.log(event.target.value)}
          name="civ_a_pick"
        />
        <div className="game-icon-status loading"></div>
      </div>
      <div className="game">
        <div className="map">HM {matchInfo.playerBusername}</div>
        <div className="map">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Fortified-Clearing.png"
            alt="arabia"
          />
        </div>
        <input
          className="input-text-field-big"
          type="text"
          placeholder="aoe2de://x/xxxxxxxxxxx"
          value={matchInfo.mapDraft ? matchInfo.mapDraft : ""}
          onChange={(event) => console.log(event.target.value)}
          name="map_pick"
        />
        <div className="game-icon-status">
          <TfiCheck />
        </div>
      </div>
      <div className="game">
        <div className="map">3º mapa</div>
        <div className="map">
          <img
            src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_cattails.png"
            alt="arabia"
          />
        </div>
        <input
          className="input-text-field-big"
          type="text"
          placeholder="aoe2de://x/xxxxxxxxxxx"
          value={matchInfo.mapDraft ? matchInfo.mapDraft : ""}
          onChange={(event) => console.log(event.target.value)}
          name="civ_b_pick"
        />
        <div className="game-icon-status">
          <TfiAlert />
        </div>
      </div>
      <p className="infoBox">
        Por favor en cuanto creéis la sala poned el id de partida aquí.
      </p>
      <div className="explanation">
        ¿Por qué necesitamos esta info?
        <ul>
          <li>Descargar las recs cuando hayan acabado las partidas</li>
          <li>
            Info para los <u>casters</u> que podrán espectar la partida mientras
            se juega.
          </li>
        </ul>
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  .explanation {
    font-style: italic;

    ul {
      list-style: square inside;
    }
  }

  .game {
    display: flex;
    align-items: center;

    .input-text-field-big {
      width: 60% !important;
      margin-right: 1rem;
    }
    .map {
      width: 8rem;
    }
    .map img {
      width: 6rem;
      margin-right: 1rem;
    }
  }
  .game-icon-status {
    display: none; // TODO: obtener datos de la partida de forma automática
    width: 2rem;
    height: 2rem;
    margin: 0;
  }
`;

export default GameIdManagement;
