import React from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

import { TfiCalendar, TfiInfoAlt } from "react-icons/tfi";

const MatchPage = () => {
  const { matchId } = useParams();

  return (
    <Wrapper>
      <ColumnLeft>
        <WidgetHeader>
          <Row>
            <div className="status">Finalizada</div>
          </Row>
          <Row>
            <div className="info-match">
              <div className="summary-column-left">
                <h2>Jornada 1</h2>
                <span>
                  <b>rudyairlines</b> vs <b>ErKamayuk</b>
                </span>
              </div>
              <div className="summary-column-right">
                <img
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/alabarderos.png"
                  alt="albarderos"
                />
                <span>Grupo A</span>
              </div>
            </div>
          </Row>
          <Row>
            <div className="result-info">
              <PlayerIcon>
                <img
                  src="https://aoe2.gg/_next/image?url=https%3A%2F%2Favatars.akamai.steamstatic.com%2F001c1ae568740fccea2eecfc56199eb06d8db6ba_full.jpg&w=256&q=75"
                  alt="rudyairlines"
                />
              </PlayerIcon>
              <div className="result">2 : 1</div>
              <PlayerIcon>
                <img
                  src="https://aoe2.gg/_next/image?url=https%3A%2F%2Favatars.akamai.steamstatic.com%2F001c1ae568740fccea2eecfc56199eb06d8db6ba_full.jpg&w=256&q=75"
                  alt="rudyairlines"
                />
              </PlayerIcon>
            </div>
          </Row>
        </WidgetHeader>
        <Widget>
          <Row>
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "left",
                alignItems: "center",
                width: "100%",
              }}
            >
              <PlayerIcon>
                <img
                  src="https://aoe2.gg/_next/image?url=https%3A%2F%2Favatars.akamai.steamstatic.com%2F001c1ae568740fccea2eecfc56199eb06d8db6ba_full.jpg&w=256&q=75"
                  alt="rudyairlines"
                />
              </PlayerIcon>
              <span style={{ marginLeft: "1rem" }}>rudyairlines</span>
            </div>
          </Row>
          <Row>
            <div className="match-history">
              <div className="match-history-item win">2</div>
              <div className="match-history-item defeat">1</div>
              <div className="match-history-item win">3</div>
              <div className="match-history-item win">V</div>
              <div className="match-history-item defeat">0</div>
              <div className="match-history-item unknow">?</div>
              <div className="match-history-item win">2</div>
            </div>
          </Row>
          <Row>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                AoE2.net
              </a>
            </div>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2insights.webp"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                aoe2insights
              </a>
            </div>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2_gg.svg"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                aoe2.gg
              </a>
            </div>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/smurf.svg"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                smurfdatabase
              </a>
            </div>
          </Row>
        </Widget>
        <Widget>
          <Row>
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "left",
                alignItems: "center",
                width: "100%",
              }}
            >
              <PlayerIcon>
                <img
                  src="https://aoe2.gg/_next/image?url=https%3A%2F%2Favatars.akamai.steamstatic.com%2F001c1ae568740fccea2eecfc56199eb06d8db6ba_full.jpg&w=256&q=75"
                  alt="rudyairlines"
                />
              </PlayerIcon>
              <span style={{ marginLeft: "1rem" }}>rudyairlines</span>
            </div>
          </Row>
          <Row>
            <div className="match-history">
              <div className="match-history-item win">2</div>
              <div className="match-history-item defeat">1</div>
              <div className="match-history-item win">3</div>
              <div className="match-history-item win">V</div>
              <div className="match-history-item defeat">0</div>
              <div className="match-history-item unknow">?</div>
              <div className="match-history-item win">2</div>
            </div>
          </Row>
          <Row>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2net.png"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                AoE2.net
              </a>
            </div>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2insights.webp"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                aoe2insights
              </a>
            </div>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/aoe2_gg.svg"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                aoe2.gg
              </a>
            </div>
            <div className="info-user">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/smurf.svg"
                alt=""
              />
              <a
                href="https://www.aoe2insights.com/user/2681270"
                target="_blank"
                rel="noopener noreferrer"
              >
                smurfdatabase
              </a>
            </div>
          </Row>
        </Widget>
      </ColumnLeft>
      <ColumnRight>
        <Row>
          <Column>
            <h2>Fecha</h2>
            <div className="date-selector">
              <TfiCalendar />
              <span>Mie 07/Feb/2024</span>
            </div>
            <div className="date-info">
              <TfiInfoAlt />
              <span>
                Desde que se anuncie la partida tenéis que poneros de acuerdo
                cuando jugar y publicar la fecha aquí. Si hay cualquier
                problema, por favor contacta con el admin de tu división.
              </span>
            </div>
          </Column>
        </Row>
        <Row>
          <Column>
            <h2>Antes de empezar</h2>
            <div className="draft-form">
              <img
                src="https://www.aoe2cm.net/images/aoe2cm2.png"
                alt="draft icon"
                className="draft-icon"
              />
              <span>Draft mapas:</span>
              <input
                type="text"
                className="input-medium"
                placeholder="link draft mapas"
              />
            </div>
            <div className="draft-form">
              <img
                src="https://www.aoe2cm.net/images/aoe2cm2.png"
                alt="draft icon"
                className="draft-icon"
              />
              <span>Draft civis:</span>
              <input
                type="text"
                className="input-medium"
                placeholder="link draft civis"
              />
            </div>
            <div className="draft-info">
              <TfiInfoAlt />
              <div>
                <p>Antes de comenzar a jugar debéis:</p>
                <p>
                  {" "}
                  - 1º draft de mapas (Anfitrión: @rudyairlines | Invitado:
                  @ErKamayuk)
                </p>
                <p>
                  {" "}
                  - 2º draft de civis (Anfitrión: @rudyairlines | Invitado:
                  @ErKamayuk)
                </p>
              </div>
            </div>
          </Column>
        </Row>
        <Row>
          <Column>
            <h2>A jugar!</h2>
            <Row>
              <div className="play-column-left">
                <p>
                  Sistema de competición: <b>PA3</b> (se juegan las 3 partidas)
                </p>
                <p>{"  "}</p>
                <p>Orden de juego de las partidas:</p>
                <div style={{ marginBottom: "1rem" }}>
                  <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                    <div className="game-no">1</div> HM de @rudyairlines
                  </div>
                  <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                    <div className="game-no">2</div> HM de @ErKamayuk
                  </div>
                  <div style={{ display: "flex", marginBottom: "0.5rem" }}>
                    <div className="game-no">3</div> Mapa neutral
                  </div>
                </div>
                <div className="faq">F.A.Q.</div>
              </div>
              <div className="play-column-right">
                <p>Temas a tener en cuenta:</p>
                <p>{"> "}Poned la partida PÚBLICA</p>
                <p>{"> "}Uníos a un canal de voz de la liga. Es OBLIGATORIO.</p>
              </div>
            </Row>
          </Column>
        </Row>
        <Row>
          <ResultsForm>
            <h2>Publicar Resultados</h2>
            <div className="games-form">
              <div className="result-games">
                <div className="game-selector">
                  <div className="game-item game-item-selected">Partida 1</div>
                  <div className="game-item">Partida 2</div>
                  <div className="game-item">Partida 3</div>
                </div>
              </div>
              <div className="map-and-civs">
                <div className="civ">
                  <img
                    src="https://alexocampos.github.io/liga-espanhola-aoe2-static/civs/persians.png"
                    alt="persians"
                  />
                  <span>Persians</span>
                </div>
                <div className="map">
                  <img
                    src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Arena.png"
                    alt="arena"
                  />
                  <span>Arena</span>
                </div>
                <div className="civ">
                  <img
                    src="https://alexocampos.github.io/liga-espanhola-aoe2-static/civs/lithuanians.png"
                    alt="Lithuanians"
                  />
                  <span>Lithuanians</span>
                </div>
              </div>
              <div className="winner-selector-form">
                <p>¿Quién ha ganado?</p>
                <div className="winner-selector">
                  <div className="winner-item winner-item-selected">
                    @rudyairlines
                  </div>
                  <div className="winner-item">@ErKamayuk</div>
                </div>
              </div>
            </div>
          </ResultsForm>
        </Row>
      </ColumnRight>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: space-evenly;

  .status {
    background-color: var(--clr-green-light);
    color: var(--clr-black);
    width: 8rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
  }

  .info-match {
    margin-top: 1rem;
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    margin-bottom: 1rem;
  }
  .summary-column-left {
    display: flex;
    flex-direction: column;

    h2 {
      font-size: 1.5rem;
    }
    h3 {
      font-size: 0.8rem;
    }
  }

  .summary-column-right {
    display: flex;
    flex-direction: column;

    img {
      width: 3rem;
    }
  }

  .result-info {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .result {
    font-size: 2.5rem;
  }

  .match-history {
    display: flex;
    flex-direction: row;
    width: 100%;
    justify-content: space-between;
    margin: 1rem;

    .match-history-item {
      background-color: var(--clr-grey-8);
      width: 2rem;
      height: 2rem;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 8px;
      margin: 0.2rem;
    }
    .win {
      background-color: var(--clr-green-dark);
    }

    .defeat {
      background-color: var(--clr-red-dark);
    }
  }

  .info-user {
    display: flex;
    align-items: center;
    margin: 1rem;
    font-size: 10px;

    img {
      width: 1.2rem;
    }
    a {
      margin-left: 0.3rem;
    }
  }
`;

const ColumnLeft = styled.div`
  width: 32vw;
`;

const Widget = styled.div`
  border: 1px solid var(--clr-violet);
  border-radius: 20px;
  padding: 1rem;
  margin-bottom: 2rem;
`;

const WidgetHeader = styled.div`
  border: 1px solid var(--clr-violet);
  border-radius: 20px;
  padding: 1rem;
  margin-bottom: 2rem;
  background-color: var(--clr-violet);
`;

const PlayerIcon = styled.div`
  border-radius: 50%;
  border: 1px solid var(--clr-violet);
  padding: 0.6rem;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--clr-black);

  img {
    border-radius: 50%;
    width: 6rem;
  }
`;

const ColumnRight = styled.div`
  border: 1px solid var(--clr-violet);
  width: 60vw;
  padding: 2rem;
  border-radius: 20px;

  h2 {
    font-size: 1.5rem;
  }

  .date-selector {
    display: flex;
    flex-direction: row;
    justify-content: left;
    align-items: center;

    span {
      margin-left: 1rem;
    }
  }
  .date-info {
    margin-top: 1rem;
    font-size: 0.8rem;
    font-style: italic;

    span {
      margin-left: 0.5rem;
    }
  }

  .draft-form {
    display: flex;
    flex-direction: row;
    justify-content: left;
    align-items: center;
    margin-bottom: 1rem;
    img {
      width: 2rem;
      margin-right: 0.5rem;
    }
    span {
      margin-right: 0.5rem;
      width: 7rem;
    }
  }

  .draft-info {
    display: flex;
    margin-top: 1rem;
    font-size: 0.8rem;
    font-style: italic;

    p {
      margin: 0;
    }

    div {
      margin-left: 0.5rem;
    }
  }

  .play-column-left {
    width: 65%;
  }
  .play-column-right {
    width: 35%;
    background-color: var(--clr-red);
    padding: 1rem;
  }
  .game-no {
    margin-right: 0.5rem;
    width: 1.5rem;
    height: 1.5rem;
    justify-content: center;
    align-items: center;
    border-radius: 100%;
    text-align: center;
    display: flex;
    color: var(--clr-grey-1);
    background-color: var(--clr-violet);
  }
`;

const Row = styled.div`
  border: 1px solid var(--clr-green);
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 4rem;
`;

const ResultsForm = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 4rem;

  .games-form {
    background-color: var(--clr-grey-c);
    border: 2px solid var(--clr-grey-d);
    border-radius: 10px;
    padding: 1rem;
  }

  .game-selector {
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;
    padding-left: 2rem;
    padding-right: 2rem;
  }

  .game-item {
    width: 6rem;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 1rem;
    cursor: pointer;
  }

  .game-item:hover {
    font-weight: bold;
    border-bottom: 1px solid var(--clr-violet);
  }

  .game-item-selected {
    border-bottom: 1px solid var(--clr-violet);
  }

  .map-and-civs {
    margin-top: 2rem;
    margin-bottom: 2rem;
    display: flex;
    flex-direction: row;
    justify-content: space-evenly;
    align-items: center;
  }

  .civ {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    img {
      width: 4rem;
      margin-bottom: 0.5rem;
    }

    :hover {
      filter: grayscale(100%);
    }
  }

  .map {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    img {
      width: 8rem;
      margin-bottom: 0.5rem;
    }

    :hover {
      filter: grayscale(100%);
    }
  }

  .winner-selector-form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    padding-left: 2rem;
    padding-right: 2rem;
  }
  .winner-selector {
    display: flex;
    width: 100%;
    flex-direction: row;
    justify-content: space-evenly;
    align-items: center;
    padding-left: 2rem;
    padding-right: 2rem;
    background-color: var(--clr-grey-d);
    border-radius: 10px;
  }
  .winner-item {
    width: 40%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 0.3rem;
    padding-top: 0.3rem;
    margin-bottom: 0.3rem;
    margin-top: 0.3rem;
    cursor: pointer;
  }
  .winner-item:hover {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
  .winner-item-selected {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-grey-e);
  }
`;
export default MatchPage;
