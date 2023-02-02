import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { TfiCheck, TfiAlert } from "react-icons/tfi";
import _ from "lodash";

const GameIdManagement = ({ params }) => {
  const { matchInfo, setMatchInfo } = params;
  const [games, setGames] = useState([]);
  const [errorLock, setErrorLock] = useState(false);
  var gamesTemplate = [
    {
      gameId: 1,
      gameAoe2Id: "",
      gameWinner: "",
      gameCivA: "",
      gameCivB: "",
      map: "",
      gameRec: "",
      description: `HM ${matchInfo.playerAusername}`,
      error: "",
    },
    {
      gameId: 2,
      gameAoe2Id: "",
      gameWinner: "",
      gameCivA: "",
      gameCivB: "",
      map: "",
      gameRec: "",
      description: `HM ${matchInfo.playerBusername}`,
      error: "",
    },
    {
      gameId: 3,
      gameAoe2Id: "",
      gameWinner: "",
      gameCivA: "",
      gameCivB: "",
      map: "",
      gameRec: "",
      description: `3º mapa`,
      error: "",
    },
  ];

  const initializeGames = (games, template) => {
    var toRet = template;
    for (var game in toRet) {
      for (var temp in games) {
        if (game.gameId === temp.gameId) {
          game.gameAoe2Id = temp.gameAoe2Id;
          game.gameWinner = temp.gameWinner;
          game.gameCivA = temp.gameCivA;
          game.gameCivB = temp.gameCivB;
          game.map = temp.map;
          game.gameRec = temp.gameRec;
          game.description = temp.description; // this field will be omited in BE. It's used only for frontal purposes
          game.error = temp.error; // this field will be omited in BE. It's used only for frontal purposes
          break;
        }
      }
    }
    return toRet;
  };

  useEffect(() => {
    console.log("let's initialize GameIdManagement");
    console.log(games);
    var temp = initializeGames(games, gamesTemplate);
    setGames([...temp]);
  }, []);

  useEffect(() => {
    if (
      games.length > 0 &&
      !_.isEqual(games, gamesTemplate) &&
      //JSON.stringify(games) !== JSON.stringify(gamesTemplate) &&
      !errorLock
    ) {
      console.log("games UPDATED");
      console.log(games);
      setMatchInfo({ ...matchInfo, games: [...games] });
    }
  }, [games]);

  const onChangeValue = (value, game) => {
    if (value && value.length > 0) {
      const nextGames = games.map((g, i) => {
        if (g.gameId === game.gameId) {
          var game_temp = g;
          game_temp.gameAoe2Id = value;

          // Allowed formats: aoe2de://x/xxxxxxxxxxx
          const regex = /aoe2de:\/\/\d\/\d(\d)+/gm;

          var m = regex.exec(value);
          if (m !== null) {
            game_temp.error = "";
          } else {
            game_temp.error = "El formato del id de partida es incorrecto";
          }
          return game_temp;
        } else {
          // The rest haven't changed
          return g;
        }
      });

      var errorList = nextGames.filter((g) =>
        g.error.length > 0 ? true : false
      );
      if (errorList.length === 0) {
        setErrorLock(false);
      } else {
        setErrorLock(true);
      }

      setGames(nextGames);
    }
  };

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

      {games.map((game) => {
        return (
          <div className="game" key={`map-aoeId-${game.gameId}`}>
            <div className="map">{game.description}</div>
            {/* // TODO: MAPA CARGADO DINÁMICAMENTE DEL DRAFT
            <div className="map">
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_arabia.png"
              alt="arabia"
            />
          </div> */}
            <input
              className="input-text-field-big"
              type="text"
              placeholder="aoe2de://x/xxxxxxxxxxx"
              value={game.gameAoe2Id ? game.gameAoe2Id : ""}
              onChange={(event) => onChangeValue(event.target.value, game)}
              name={`gameAoe2Id-${game.gameId}`}
            />
            {game.error ? (
              <div className="game-icon-status">
                <TfiAlert />
              </div>
            ) : (
              ""
            )}
            {!game.error && game.gameAoe2Id ? (
              <div className="game-icon-status">
                <TfiCheck />
              </div>
            ) : (
              ""
            )}
            {/* // TODO: ESTADO DEL STATUS OBTENIDO VÍA AOE2NET
            <div className="game-icon-status loading"></div>
            <div className="game-icon-status">
              <TfiAlert />
            </div>
            <div className="game-icon-status">
              <TfiCheck />
            </div> */}
          </div>
        );
      })}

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
    //display: none; // TODO: obtener datos de la partida de forma automática
    width: 2rem;
    height: 2rem;
    margin: 0;
  }
`;

export default GameIdManagement;
