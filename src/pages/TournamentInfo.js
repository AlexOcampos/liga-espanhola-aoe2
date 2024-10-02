import { Parallax, ParallaxLayer } from "@react-spring/parallax";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { TfiAngleDown } from "react-icons/tfi";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import {
  ButtonModern,
  Calendar,
  NotificationHome,
  MatchSummary,
  DivisionsList,
} from "../components";
import { useNavContext } from "../context/nav_context";
import {
  current_tournament,
  eventsT8,
  api_v3_get_tournament_by_id,
  draftT9,
  match_list,
  current_background_video,
} from "../utils/constants";

const TournamentInfo = () => {
  const { tournamentId } = useParams();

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
  const [tournament, setTournament] = useState({});

  const [matchesInProgress, setMatchesInProgress] = useState(true);
  const [matchesError, setMatchesError] = useState(false);
  const [matchesCompleted, setMatchesCompleted] = useState(false);
  const [matches, setMatches] = useState([]);

  const [registersClosed, setRegistersClosed] = useState(false); // TODO: hacerlo en función del estado del torneo

  useEffect(() => {
    const loadDivisions = async () => {
      const url = api_v3_get_tournament_by_id(current_tournament);

      try {
        setDivisionsInProgress(true);
        const response = await axios.get(url);
        if (response.status === 200) {
          const divs = response.data.divisions.sort((a, b) =>
            a.sequence > b.sequence ? 1 : -1
          );
          setTournament(response.data);
          setDivisions(divs);
          setDivisionsInProgress(false);
          setDivisionsError(false);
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

    loadDivisions();
  }, []);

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

  return (
    <Wrapper>
      <Parallax pages={6.2} style={{ top: "10vh", left: "0", height: "90vh" }}>
        <ParallaxLayer offset={0} speed={1.5}>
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
        </ParallaxLayer>
        <ParallaxLayer offset={0} speed={2.5}>
          <div className="container">
            <img
              src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/lea_t9.png"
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
          <div className="container-notification">
            {/* <NotificationHome texts={["La liga termina el 18/Julio!"]} /> */}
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
          {registersClosed ? (
            ""
          ) : (
            <h3>
              La T9 viene cargada de novedades así que no te lo pienses más
              y....
            </h3>
          )}
          {registersClosed ? (
            ""
          ) : (
            <div className="links">
              <ButtonModern
                text="APÚNTATE!"
                link={`/register/tournament/${tournamentId}`}
                marginTop="0.8rem"
                marginBottom="0.8rem"
                fontSize="1.8em"
              />
            </div>
          )}
          <div className="registers">
            <Link to={`/registers/${current_tournament}`}>Ver inscritos</Link>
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
          {divisionsCompleted && tournament && tournament.milestones ? (
            <Calendar events={tournament.milestones} filterEvents={false} />
          ) : (
            <p style={{ color: "var(--clr-red)" }}>
              Error cargando el calendario <br />
              {divisionsCompleted} <br />
              {JSON.stringify(tournament)}
            </p>
          )}

          <p style={{ color: "var(--clr-black)" }}>
            Tendréis 2 semanas para jugar cada jornada.{" "}
          </p>
          <p style={{ color: "var(--clr-black)" }}>
            Esta temporada, como novedad,{" "}
            <b>volveremos a publicar las jornadas 6 y 7 juntas</b> para que
            tengáis 2 semanas para jugar 2 jornadas.
          </p>
          <p style={{ color: "var(--clr-black)" }}>
            En el inicio de cada jornada iremos revelando tu próximo rival.
          </p>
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
                alt="Arabia"
              />
              <div>Arabia</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_golden_lakes.png"
                alt="Golden Lakes"
              />
              <div>Golden Lakes</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_border_dispute.png"
                alt="Border Dispute"
              />
              <div>Border Dispute</div>
            </Map>

            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_andalucia.png"
                alt="Andalucia"
              />
              <div>Andalucía</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_mired.png"
                alt="cm_generic.png"
              />
              <div>Mired</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_rocky_forest.png"
                alt="cm_generic.png"
              />
              <div>Rocky Forest</div>
            </Map>
            <Map>
              <img
                className="fade-slide-down-opacity-2"
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/maps/LEA_Islands.png"
                alt="Arabia"
              />
              <div>Islands</div>
            </Map>
          </Maps>
          <p>
            - Publicaremos un mod con todos los mapas una vez los hayamos
            revelado todos -
          </p>
          {/* <p>
            Suscríbete al mod{" "}
            <a
              href="https://www.ageofempires.com/mods/details/212701"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--clr-yellow-dark)" }}
            >
              LEA-LigaEspanolaT8
            </a>{" "}
            para tenerlos en el juego. Publicaremos un mod con todos los mapas,
            una vez que sean todos anunciados.{" "}
            <u>Es obligatorio utilizar el mod en las partidas de la LEA</u>.
          </p> */}
          <Drafts>
            <h2>Drafts de mapas y civis</h2>

            <div className="links-drafts">
              <button className="btn">
                <a href={draftT9.draft_PA3.civLink}>Draft de civis PA3</a>
              </button>
              <button className="btn">
                <a href={draftT9.draft_BO5.civLink}>Draft de civis BO5</a>
              </button>
              {/* <button className="btn">
                <a href={draftT9.draft_PA3.mapLink}>Draft de mapas PA3</a>
              </button>
              <button className="btn">
                <a href={draftT9.draft_PA3.civLink}>Draft de civis PA3</a>
              </button>
              <button className="btn">
                <a href={draftT9.draft_BO5.mapLink}>Draft de mapas BO5</a>
              </button>
              <button className="btn">
                <a href={draftT9.draft_BO5.civLink}>Draft de civis BO5</a>
              </button> */}
            </div>
            <p>
              - Publicaremos los drafts de mapas una vez hayamos publicado todos
              -
            </p>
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
            En las pasadas temporadas os ha gustado el formato así que hemos
            tomado nota y lo repetiremos.{" "}
            <u>
              Grupos de 8 jugadores en los que se jugará todos contra todos.
            </u>
          </p>
          <p>Los grupos estarán repartidos en las siguientes divisiones:</p>
          {divisionsCompleted && !divisionsError && !divisionsInProgress ? (
            <DivisionsList divisions={divisions} />
          ) : (
            ""
          )}
          <p style={{ color: "var(--clr-black)" }}>
            En función del número de participantes, intentaremos equilibrar
            algunas divisiones en las que había diferencias de ELO muy
            significativas, por lo que puede que se produzcan algunos ascensos
            administrativos, siempre por el bien de la competición.
          </p>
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
            <p style={{ marginTop: "2rem" }}>
              <a
                href="https://docs.google.com/document/d/1FjRE71cCgyZNgVvvynmMtX7zRycSfutl/edit?usp=sharing&ouid=101891344918082115048&rtpof=true&sd=true"
                target="_blank"
                rel="noopener noreferrer"
              >
                <button className="btn">Handbook {tournament.name}</button>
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
            <div>
              <p>
                Como sabéis, la intención es que la Comunidad siga creciendo y
                la competitividad (sana) también. Por ello es bueno que haya
                premios y para ello este año las donaciones las utilizaremos de
                la siguiente manera (los % de los premios aún están por
                determinar):
              </p>
              <ul>
                <li>
                  <b>Paladines</b>: Recibirán premio económico los 2 primeros
                  clasificados.
                </li>
                <li>
                  <b>Campeones</b>: Recibirá premio económico el campeón.
                </li>
                <li>
                  <b>Mandobles</b>: Recibirá premio económico el campeón.
                </li>
              </ul>
              <p style={{ marginTop: "2rem" }}>
                Para el resto de divisiones en lugar de recibir un premio
                económico, creemos que es un mejor premio el tener 1h de
                coaching con un jugador de más nivel de la comunidad.
              </p>
            </div>
            <div>
              Todos los campeones además, se llevarán de premio una taza
              personalizada con su logo y su división. Esta fue la taza de la
              pasada temporada, aunque el diseño de esta aún está por
              determinar:
            </div>
            <div style={{ marginTop: "2rem" }}>
              <img
                src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/tazas.png"
                alt="tazas"
                className="img-tazas"
                style={{ width: "75%" }}
              />
            </div>
          </Prizes>
        </ParallaxLayer>
      </Parallax>
    </Wrapper>
  );
};

const Prizes = styled.div`
  color: var(--clr-black);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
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

  @media (max-width: 992px) {
    margin-bottom: 2rem;
    padding: 2rem;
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
    max-height: 8rem;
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

export default TournamentInfo;
