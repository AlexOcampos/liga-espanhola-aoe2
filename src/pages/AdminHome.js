import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { ButtonModern } from "../components";
import { useNavContext } from "../context/nav_context";
import { FiSettings } from "react-icons/fi";

import axios from "axios";
import {
  current_tournament,
  api_v3_list_of_tournaments,
} from "../utils/constants";
import {
  TfiUser,
  TfiViewListAlt,
  TfiLayoutListThumbAlt,
  TfiLayoutColumn2,
} from "react-icons/tfi";
import { Loading, ImageWithFallback } from "../components";
import { randomAvatar } from "../utils/constants";
import { Link } from "react-router-dom";

const AdminHome = () => {
  const { user } = useNavContext();
  const [tournaments, setTournaments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTournament, setCurrentTournament] =
    useState(current_tournament);

  useEffect(() => {
    setIsLoading(true);
    axios
      .get(api_v3_list_of_tournaments())
      .then((response) => {
        const sortedTournaments = response.data.sort((a, b) => {
          return new Date(a.startDate) - new Date(b.startDate);
        });
        setTournaments(sortedTournaments);
        setIsLoading(false);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  if (!user) {
    console.log(user);
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a este perfil.
      </Wrapper>
    );
  }

  if (!user.isAdmin) {
    return (
      <Wrapper className="page section section-center">
        Lo siento majete pero estás intentando acceder a donde no debes.
      </Wrapper>
    );
  }

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Wrapper>
      <div className="title">
        <h2>Admin Panel</h2>
        <div className="underline"></div>
      </div>
      <Hello>
        <PlayerIcon>
          <ImageWithFallback
            src={user.discordAvatarURL || randomAvatar()}
            alt={user.username}
            fallbackSrc={randomAvatar()}
          />
        </PlayerIcon>
        <div>
          <p>Hola {user.username}, estás guapísimo como siempre :)</p>
          <p>Que tengas un feliz día administrando la liga.</p>
        </div>
      </Hello>

      <TournamentItems>
        {tournaments.map((tournament) => {
          return (
            <div
              key={tournament.tournamentId}
              className={`tournament-item ${
                currentTournament === tournament.tournamentId
                  ? "tournament-item-selected"
                  : ""
              }`}
              onClick={() => setCurrentTournament(tournament.tournamentId)}
            >
              {tournament.name.replace("Temporada ", "T")}
            </div>
          );
        })}
        <Link
          to="/admin/tournament/admin"
          className={`tournament-item-settings`}
        >
          <FiSettings />
        </Link>
      </TournamentItems>

      <Content>
        <div className="options">
          <div className="icon">
            <TfiUser />
          </div>
          <ButtonModern
            text="Inscripciones T8"
            link={`/admin/registrations/${current_tournament}`}
            marginTop="0.5rem"
            marginBottom="0.5rem"
            fontSize="1.2em"
          />
          <p>Gestionar las inscripciones de jugadores</p>
        </div>
        <div className="options">
          <div className="icon">
            <TfiViewListAlt />
          </div>

          <ButtonModern
            text="Admin T8"
            link={`/admin/tournament/${current_tournament}`}
            marginTop="0.5rem"
            marginBottom="0.5rem"
            fontSize="1.2em"
          />
          <p>Gestionar divisiones y grupos</p>
        </div>

        <div className="options">
          <div className="icon">
            <TfiLayoutListThumbAlt />
          </div>

          <ButtonModern
            text="Partidos T8"
            link={`/admin/tournament/${current_tournament}/matches`}
            marginTop="0.5rem"
            marginBottom="0.5rem"
            fontSize="1.2em"
          />
          <p>Revisar partidos</p>
        </div>

        <div className="options">
          <div className="icon">
            <TfiLayoutColumn2 />
          </div>

          <ButtonModern
            text="Crear partidos"
            link={`/admin/tournament/${current_tournament}/matches/create`}
            marginTop="0.5rem"
            marginBottom="0.5rem"
            fontSize="1.2em"
          />
          <p>Crear partidos manualmente</p>
        </div>

        {/* <p>Crear partidos manualmente:</p>
            <ButtonModern
              text="Crear Partidos"
              link="/admin/matches"
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            /> */}
        {/* <ButtonModern
              text="Grupos"
              link="/admin/groups"
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            /> */}
      </Content>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  display: flex;
  flex-direction: column;
  margin: 2rem;

  .title {
    text-align: left;
  }
  .underline {
    margin-left: 0;
  }
`;

const Hello = styled.div`
  margin-top: 2rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background-color: var(--clr-violet);
  display: flex;
  flex-direction: row;
  align-items: center;

  p {
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
  }
`;

const Content = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;

  .options {
    background-color: var(--clr-grey-c);
    border: 2px solid var(--clr-grey-d);
    border-radius: 10px;
    margin: 1rem;
    padding: 1rem;
    height: 14rem;
    width: 24rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    p {
      margin: 0.5rem;
      font-size: 0.9rem;
      font-style: italic;
    }
  }
  .icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 8rem;
    height: 8rem;
    > * {
      width: 3rem;
      height: 3rem;
    }
  }
`;

const PlayerIcon = styled.div`
  border-radius: 50%;
  border: 1px solid var(--clr-violet);
  padding: 0.6rem;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--clr-black);
  margin-right: 2rem;

  img {
    border-radius: 50%;
    width: 6rem;
    height: 6rem;
  }
`;

const TournamentItems = styled.div`
  display: flex;
  width: 100%;
  flex-direction: row;
  justify-content: space-evenly;
  align-items: center;
  padding-left: 2rem;
  padding-right: 2rem;
  background-color: var(--clr-grey-d);
  border-radius: 10px;
  .tournament-item-settings {
    width: 4rem;
    margin-left: 2rem;
    padding: 0.5rem;

    :hover {
      cursor: pointer;
      background-color: var(--clr-black);
    }
  }

  .tournament-item {
    width: 40%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding-bottom: 0.3rem;
    padding-top: 0.3rem;
    margin-bottom: 0.3rem;
    margin-top: 0.3rem;
    cursor: pointer;
    border: 1px solid var(--clr-grey-d);
  }
  .tournament-item:hover {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
  .tournament-item-selected {
    background-color: var(--clr-black);
    border-radius: 20px;
    border: 1px solid var(--clr-violet);
  }
`;
export default AdminHome;
