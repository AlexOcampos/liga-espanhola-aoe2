import { Parallax, ParallaxLayer } from "@react-spring/parallax";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { TfiAngleDown } from "react-icons/tfi";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import {
  ButtonModern,
  Calendar,
  NotificationHome,
  MatchSummary,
} from "../components";
import { useNavContext } from "../context/nav_context";
import {
  current_season,
  eventsT7,
  list_of_divisions_url,
  login_url,
  redirect_login_url,
  season_id,
  draftT7,
  match_list,
} from "../utils/constants";

const HomePage = () => {
  const location = useLocation();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();
  const [closed, setClosed] = useState(true);
  const { accessToken, setAuthTokens } = useNavContext();

  const [divisionsInProgress, setDivisionsInProgress] = useState(true);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisionsCompleted, setDivisionsCompleted] = useState(false);
  const [divisions, setDivisions] = useState([]);

  const [matchesInProgress, setMatchesInProgress] = useState(true);
  const [matchesError, setMatchesError] = useState(false);
  const [matchesCompleted, setMatchesCompleted] = useState(false);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    loadDivisions();
    loadMatches();
  }, []);

  const loadDivisions = async () => {
    const url = list_of_divisions_url;

    try {
      setDivisionsInProgress(true);
      const response = await axios.get(url);
      if (response.status === 200) {
        const divs = response.data.sort((a, b) =>
          a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1
        );
        setDivisions(divs);
        setDivisionsInProgress(false);
        setDivisionsCompleted(true);
        return true;
      } else {
        console.log(`(${response.status}) response: ${response.data}`);
        setDivisionsInProgress(false);
        setDivisionsError(true);
        return false;
      }
    } catch (error) {
      setDivisionsInProgress(false);
      setDivisionsError(true);
      return false;
    }
  };

  const loadMatches = async () => {
    // Obtener la fecha actual
    var currentDate = new Date();

    // Establecer la hora a las 00:00
    currentDate.setHours(0, 0, 0, 0);
    currentDate.setDate(currentDate.getDate() - 1);

    // Obtener la fecha actual + 3 días
    var endDate = new Date(currentDate);
    endDate.setDate(currentDate.getDate() + 3);

    // Formatear las fechas en formato ISO 8601
    var currentDateISO = currentDate.toISOString();
    var endDateISO = endDate.toISOString();

    const url = `${match_list}?startDate=${currentDateISO}&endDate=${endDateISO}`;

    try {
      setMatchesInProgress(true);
      const response = await axios.get(url);
      if (response.status === 200) {
        const matches_list = response.data.sort((a, b) =>
          a.matchDate.toLowerCase() > b.matchDate.toLowerCase() ? 1 : -1
        );
        setMatches(matches_list);
        setMatchesInProgress(false);
        setMatchesCompleted(true);
        return true;
      } else {
        console.log(`(${response.status}) response: ${response.data}`);
        setMatchesInProgress(false);
        setMatchesError(true);
        return false;
      }
    } catch (error) {
      setMatchesInProgress(false);
      setMatchesError(true);
      return false;
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setCode(params.get("code"));
    if (!params.get("code")) {
      setError("¿Has iniciado sesión correctamente en Discord?");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function fetchData(code) {
      if (code && code.length > 0) {
        setLoading(true);
        setError(false);

        // Append "code" to register URL
        console.log(login_url);
        var new_url = new URL(login_url.toString());
        let params = new URLSearchParams(new_url.search);
        params.set("code", code);
        params.set("redirectUri", redirect_login_url);
        new_url.search = params.toString();

        console.log(new_url.toString());

        // Login Player
        try {
          const response = await axios.get(new_url.toString());
          console.log(response);
          if (response.status === 200) {
            console.log(response.data); // DEBUG
            setAuthTokens(
              response.data.access_token,
              response.data.access_token
            );
            setLoading(false);
          }
        } catch (error) {
          if (error.response.status > 500) {
            setError(`Se ha producido un error en el login (code=${4})`);
          } else if (error.response.status === 409) {
            setError("");
            setLoading(false);
          } else {
            setError(`Se ha producido un inesperado (code=UNKNOW)`);
          }
          setLoading(false);
        }
      }
    }
    fetchData(code);
  }, [code]);

  return (
    <Wrapper>
      <Parallax pages={6.2} style={{ top: "10vh", left: "0", height: "90vh" }}>
        <ParallaxLayer offset={0} speed={1.5}>
          <div className="container">
            <video
              className="background-video"
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/videos/home-video-t7_v3.mp4"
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
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_t7.png"
              alt="logo liga española AoE2"
              style={{
                marginTop: "10vh",
                width: "40vh",
              }}
              className="logo fade-slide-down-opacity-4"
            />
            <MoreNews2>
              <div className="bounce fade-in-opacity">
                <TfiAngleDown size={42} />
              </div>
            </MoreNews2>
          </div>
        </ParallaxLayer>
        <ParallaxLayer offset={0} speed={3}>
          <div className="container-notification fade-in-opacity">
            <NotificationHome texts={["La liga termina el 18/Julio!"]} />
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
          {/* <h1 className="special-title shake">Hemos vuelto!!!!</h1>
          <h3>
            La T7 viene cargada de novedades así que no te lo pienses más y....
          </h3>
          <div className="links">
            <ButtonModern
              text="APÚNTATE!"
              link="/register"
              marginTop="0.8rem"
              marginBottom="0.8rem"
              fontSize="1.8em"
            />
          </div> */}
          <h3>Próximos partidos</h3>
          <MatchCalendar>
            {matchesInProgress ? (
              <div className="loading">
                <div className="lds-dual-ring"></div>
              </div>
            ) : (
              ""
            )}
            {matchesError ? (
              <div className="error">
                Ha ocurrido un error cargando los próximos partidos
              </div>
            ) : (
              ""
            )}
            {matchesCompleted ? (
              <div className="matches-list">
                {matches.map((match) => {
                  return (
                    <MatchSummary
                      key={`matchsummary-${match.matchId}`}
                      {...match}
                      spoiler={false}
                    />
                  );
                })}
              </div>
            ) : (
              ""
            )}
          </MatchCalendar>
          <h3>Divisiones</h3>
          <DivisionList>
            {divisionsInProgress ? (
              <div className="loading">
                <div className="lds-dual-ring"></div>
              </div>
            ) : (
              ""
            )}
            {divisionsError ? (
              <div className="error">
                Ha ocurrido un error cargando las divisiones
              </div>
            ) : (
              ""
            )}

            {/* <p>En breve publicaremos toda la info.</p> */}
            {divisionsCompleted
              ? divisions.map((division) => {
                  return (
                    <Division key={division.divisionId}>
                      <img src={division.image} alt={division.name} />
                      <div className="group-list">
                        {division.groups.map((group) => {
                          return (
                            <span
                              key={`${division.divisionId}-${group.groupId}`}
                            >
                              <Link
                                to={`/season/${season_id}/group/${group.groupId}`}
                              >
                                {group.name}
                              </Link>
                            </span>
                          );
                        })}
                      </div>
                    </Division>
                  );
                })
              : ""}
          </DivisionList>
          <div className="registers">
            <Link to={`/registers/${current_season}`}>Ver inscritos</Link>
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
          <p style={{ color: "var(--clr-black)" }}>
            Igual que la temporada anterior tendremos{" "}
            <b>7 Jornadas + 2 semanas de PlayOffs</b>.
          </p>
          <p style={{ color: "var(--clr-black)" }}>
            Microsoft suele hacer mantenimientos los miércoles, por lo que esta
            temporada el <b>inicio y fin de las jornadas será los Martes</b>.
          </p>
          <Calendar events={eventsT7} filterEvents={false} />
          <p style={{ color: "var(--clr-black)" }}>
            Tendréis 2 semanas para jugar cada jornada. <br />
            Esta temporada, como novedad,{" "}
            <b>se publicarán las jornadas 5, 6 y 7 juntas</b> para que tengáis 3
            semanas para jugar 3 jornadas.
          </p>
          <p>En el inicio de cada jornada iremos revelando tu próximo rival.</p>
        </ParallaxLayer>
        <ParallaxLayer
          offset={2.6}
          speed={0.8}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            flexDirection: "column",
          }}
        >
          <h1 className="special-title">Pool de mapas y Drafts</h1>
          <Maps>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_arabia.png"
                alt="LEA_Arabia"
              />
              <div>Arabia KotD5</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Koala.png"
                alt="LEA_Koala"
              />
              <div>Koala</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Nomada.png"
                alt="LEA_Nomada"
              />
              <div>Nómada</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Northern_Islands.png"
                alt="LEA_Northern_islands"
              />
              <div>Northern Islands</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Arena.png"
                alt="LEA_Arena"
              />
              <div>Arena</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Shoals.png"
                alt="LEA_Shoals"
              />
              <div>Shoals</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Sunburn.png"
                alt="LEA_Sunburn"
              />
              <div>Sunburn</div>
            </Map>
          </Maps>
          <p>
            Suscríbete al mod{" "}
            <a
              href="https://www.ageofempires.com/mods/details/167475/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--clr-yellow-dark)" }}
            >
              LEA LigaEspanolaT7
            </a>{" "}
            para tenerlos en el juego.{" "}
            <u>Es obligatorio utilizar el mod en las partidas de la LEA</u>.
          </p>
          <Drafts>
            <h2>Drafts de mapas y civis</h2>
            <div className="links-drafts">
              <button className="btn">
                <a href={draftT7.draft_PA3.mapLink}>Draft de mapas PA3</a>
              </button>
              <button className="btn">
                <a href={draftT7.draft_PA3.civLink}>Draft de civis PA3</a>
              </button>
              <button className="btn">
                <a href={draftT7.draft_BO5.mapLink}>Draft de mapas BO5</a>
              </button>
              <button className="btn">
                <a href={draftT7.draft_BO5.civLink}>Draft de civis BO5</a>
              </button>
            </div>
          </Drafts>
        </ParallaxLayer>
        <ParallaxLayer
          offset={3.5}
          speed={0.8}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            backgroundColor: "var(--clr-grey-1)",
            flexDirection: "column",
          }}
        >
          <h1 className="dark-special-title">Divisiones</h1>
          <p style={{ color: "var(--clr-black)" }}>
            En la temporada anterior os ha gustado el formato así que hemos
            tomado nota y lo repetiremos.{" "}
            <u>
              Grupos de 8 jugadores en los que se jugará todos contra todos.
            </u>
          </p>
          <p>Los grupos estarán repartidos en las siguientes divisiones:</p>
          <Divisions>
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/paladines.png"
              alt="Paladines"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/campeones.png"
              alt="Campeones"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/mandobles.png"
              alt="Mandobles"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/espadas-largas.png"
              alt="Espadas Largas"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/hombres-de-armas.png"
              alt="Hombre de Armas"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/alabarderos.png"
              alt="Alabarderos"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/milicias.png"
              alt="Milicias"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/piqueros.png"
              alt="Piqueros"
            />
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/divisions/lanceros.png"
              alt="Lanceros"
            />
          </Divisions>
        </ParallaxLayer>
        <ParallaxLayer
          offset={4.2}
          speed={0.5}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            flexDirection: "column",
          }}
        >
          <h1 className="special-title">Otras normas</h1>
          <div style={{ marginLeft: "2rem", marginRight: "2rem" }}>
            <p>
              Si vas a intentar hacer trampas o ser poco deportivo, mejor no te
              apuntes. Aquí venimos a pasarlo bien y disfrutar de nuestro amado
              AoE2.
            </p>
            <p>
              Aún así siempre habrá alguno que se apunte igualmente y que la
              líe, así que desde la Organización y con la ayuda de los Admin,
              intentaremos estar atentos a todo aquel que haga trampas o cometa
              cualquier tipo de falta de respeto, para expulsarlo tanto de la
              temporada actual, como de las posteriores.
            </p>
            <p>
              Desde la organización esperamos que disfrutes la temporada, lo
              pases bien y conozcas a los maravillosos seres humanos que
              formamos parte de esta nuestra comunidad.
            </p>
            <p>
              Estamos poniendo nuestro máximo esfuerzo en intentar que todos los
              jugadores lo paséis bien.
            </p>
            <p>(en serio, estaría fantástico que te leyeras el Handbook)</p>
            <p>
              <a
                href="https://docs.google.com/document/d/14ztVrO-8fSY5Mfn_tHre5ueHB7WSZBIq/edit?usp=sharing&ouid=101891344918082115048&rtpof=true&sd=true"
                target="_blank"
                rel="noopener noreferrer"
              >
                <button className="btn">Handbook T7</button>
              </a>
            </p>
          </div>
        </ParallaxLayer>
        <ParallaxLayer
          offset={5.1}
          speed={0.8}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            backgroundColor: "var(--clr-grey-1)",
            flexDirection: "column",
          }}
        >
          <h1 className="dark-special-title">Premios</h1>
          <Prizes>
            <div className="column-1">
              <p>
                Como sabéis, la intención es que la Comunidad siga creciendo y
                la competitividad (sana) también. Por ello es bueno que haya
                premios y para ello este año las donaciones las utilizaremos de
                la siguiente manera (los % de los premios aún están por
                determinar):
              </p>
              <ul>
                <li>
                  <b>Paladines</b>: Recibirán premio económico los 3 primeros
                  clasificados. El primero recibirá también un cepillo eléctrico
                  cortesía de{" "}
                  <a href="https://www.twitch.tv/drfergav">DrFergav</a>.
                </li>
                <li>
                  <b>Campeones</b>: Recibirá premio económico el campeón y un
                  cepillo eléctrico cortesía de{" "}
                  <a href="https://www.twitch.tv/drfergav">DrFergav</a>.
                </li>
                <li>
                  <b>Mandobles</b>: Recibirá premio económico el campeón y un
                  cepillo eléctrico cortesía de{" "}
                  <a href="https://www.twitch.tv/drfergav">DrFergav</a>.
                </li>
              </ul>
              <p>
                Para el resto de divisiones en lugar de recibir un premio
                económico (el a medida que bajamos de división este es más
                bajo), creemos que es un mejor premio el tener 1h de coaching
                con un jugador top de la comunidad. En este caso el encargado
                será <a href="https://www.twitch.tv/m0re_aoe">m0re_aoe</a> uno
                de los mejores jugadores de la Comunidad Española que ha dado
                muchas sorpresas este año. Estamos seguros que de su mano los
                campeones de cada división darán un salto de calidad.
              </p>
              <p>
                Además recibirán también un cepillo eléctrio cortesía de{" "}
                <a href="https://www.twitch.tv/drfergav">DrFergav</a>.
              </p>
            </div>
            <div className="column-2">
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/more.png"
                alt="m0re"
                className="img-more"
              />
            </div>
          </Prizes>
        </ParallaxLayer>
      </Parallax>
    </Wrapper>
  );
};

const Prizes = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  p,
  ul,
  li {
    color: var(--clr-black);
  }

  ul {
    list-style-type: circle;
    padding-left: 2rem;
  }

  a {
    color: var(--clr-primary);
  }

  .column-1 {
    width: 70%;
  }
  .column-2 {
    width: 20%;
  }
  .img-more {
    width: 8rem;
  }

  @media (max-width: 992px) {
    margin-bottom: 2rem;
    .column-1 {
      width: 60%;
    }
    .column-2 {
      width: 20%;
    }
  }
`;

const Drafts = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-top: 4rem;

  .links-drafts {
    display: flex;
    justify-content: center;
    align-items: center;
    button {
      margin: 2rem;
    }
  }
`;

const Wrapper = styled.main`
  margin-top: 10vh;
  background-color: var(--clr-red-light);

  h3,
  p {
    margin: 0.4rem;
  }

  h3 {
    margin: 1rem;
  }

  .container {
    width: 100%;
    height: 100vh;
    position: absolute;
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .container-notification {
    width: 100vw;
    height: 100vh;
    position: absolute;
    right: 0;

    @media (max-width: 992px) {
      display: flex;
      justify-content: center;
      right: auto;
    }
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

const MoreNews2 = styled.div`
  position: relative;
  bottom: -6rem;
`;

const Maps = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
`;

const Map = styled.div`
  margin: 1rem;
  img {
    width: 16rem;
  }
  div {
    transform: rotate(-28deg);
    width: 6rem;
    /* background-color: brown; */
    position: relative;
    top: -2rem;
    left: 11rem;
  }
`;

const Divisions = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  img {
    width: 6rem;
    margin: 0.5rem;
    border-radius: 16px;
  }
`;

const Division = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  padding: 1rem;

  img {
    width: 4rem;
    height: 4rem;
  }
  span {
    width: 100%;
    margin: 1.5rem;
    display: flex;
    align-items: center;
  }

  .div-name {
    min-width: 10rem;
  }

  .group-list {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-wrap: wrap;
    span {
      margin-top: 0.3rem;
      margin-bottom: 0.3rem;
    }
  }

  @media (max-width: 992px) {
    width: 30vw;
  }
`;

const DivisionList = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;

  @media (max-width: 992px) {
    justify-content: space-between;
  }
`;

const MatchCalendar = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;

  .matches-list {
    height: 10rem;
    width: 100%;
    overflow: auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
`;

export default HomePage;
