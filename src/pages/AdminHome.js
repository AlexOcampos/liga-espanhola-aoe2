import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { ButtonModern, Loading, TournamentSelector } from "../components";
import { ImageWithFallback } from "../components/match";
import { useNavContext } from "../context/nav_context";
import { FiSettings, FiAward } from "react-icons/fi";
import {
  TfiUser,
  TfiViewListAlt,
  TfiLayoutListThumbAlt,
  TfiLayoutColumn2,
} from "react-icons/tfi";
import axios from "axios";
import {
  current_tournament,
  api_v3_list_of_tournaments,
  randomAvatar,
} from "../utils/constants";
import { Link } from "react-router-dom";

const AdminHome = () => {
  const { user } = useNavContext();
  const [tournaments, setTournaments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTournament, setSelectedTournament] = useState({
    id: "",
    name: "",
  });

  useEffect(() => {
    const fetchTournaments = async () => {
      setIsLoading(true);
      try {
        const { data } = await axios.get(api_v3_list_of_tournaments());
        // Ordenar las temporadas por fecha de inicio en orden descendente (más reciente primero)
        const sortedTournaments = data.sort(
          (a, b) => new Date(b.startDate) - new Date(a.startDate)
        );
        setTournaments(sortedTournaments);
        // Seleccionar la temporada más actual (la primera en la lista ordenada)
        if (sortedTournaments.length > 0) {
          setSelectedTournament({
            id: sortedTournaments[0].tournamentId,
            name: sortedTournaments[0].name,
          });
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTournaments();
  }, []);

  if (!user) {
    return (
      <Unauthorized message="Debes iniciar sesión para acceder a este perfil." />
    );
  }

  if (!user.isAdmin && !user.isModerator) {
    return (
      <Unauthorized message="Lo siento, pero estás intentando acceder a donde no debes." />
    );
  }

  if (isLoading) return <Loading />;

  return (
    <Wrapper>
      <Header title="Admin Panel" />
      <WelcomeMessage user={user} />
      <TournamentList
        tournaments={tournaments}
        currentTournament={selectedTournament}
        setCurrentTournament={setSelectedTournament}
      />
      <ActionButtons currentTournament={selectedTournament} />
    </Wrapper>
  );
};

const Unauthorized = ({ message }) => (
  <Wrapper className="page section section-center">{message}</Wrapper>
);

const Header = ({ title }) => (
  <div className="title">
    <h2>{title}</h2>
    <div className="underline"></div>
  </div>
);

const WelcomeMessage = ({ user }) => (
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
);

const TournamentList = ({
  tournaments,
  currentTournament,
  setCurrentTournament,
}) => (
  <TournamentSelector
    tournaments={tournaments}
    currentTournament={currentTournament.id}
    setCurrentTournament={(tournamentId) => {
      const tournament = tournaments.find(
        (t) => t.tournamentId === tournamentId
      );
      setCurrentTournament({
        id: tournamentId,
        name: tournament ? tournament.name : "",
      });
    }}
  />
);

const ActionButtons = ({ currentTournament }) => {
  const { user } = useNavContext();

  if (user.isModerator && !user.isAdmin) {
    return (
      <Content>
        <ActionItem
          icon={<TfiLayoutListThumbAlt />}
          text={`Partidos ${currentTournament.name.replace("Temporada ", "T")}`}
          link={`/admin/tournament/${currentTournament.id}/matches`}
          description="Revisar partidos"
        />
      </Content>
    );
  }

  return (
    <Content>
      <ActionItem
        icon={<TfiUser />}
        text={`Inscripciones ${currentTournament.name.replace(
          "Temporada ",
          "T"
        )}`}
        link={`/admin/registrations/${currentTournament.id}`}
        description="Gestionar las inscripciones de jugadores"
      />
      <ActionItem
        icon={<TfiViewListAlt />}
        text={`Admin ${currentTournament.name.replace("Temporada ", "T")}`}
        link={`/admin/tournament/${currentTournament.id}`}
        description="Gestionar divisiones y grupos"
      />
      <ActionItem
        icon={<TfiViewListAlt />}
        text={`Admin ${currentTournament.name.replace(
          "Temporada ",
          "T"
        )} Groups`}
        link={`/admin/tournament/${currentTournament.id}/groups-management`}
        description="Gestionar divisiones y grupos"
      />
      <ActionItem
        icon={<TfiLayoutListThumbAlt />}
        text={`Partidos ${currentTournament.name.replace("Temporada ", "T")}`}
        link={`/admin/tournament/${currentTournament.id}/matches`}
        description="Revisar partidos"
      />
      <ActionItem
        icon={<TfiLayoutColumn2 />}
        text={`Crear partidos ${currentTournament.name.replace(
          "Temporada ",
          "T"
        )}`}
        link={`/admin/tournament/${currentTournament.id}/matches/create`}
        description="Crear partidos manualmente"
      />
      <ActionItem
        icon={<FiSettings />}
        text={`Detalles ${currentTournament.name.replace("Temporada ", "T")}`}
        link={`/admin/tournament/${currentTournament.id}/details`}
        description="Editar detalles del torneo (mapas, imagen, descripciones, etc.)"
      />
      <ActionItem
        icon={<FiAward />}
        text="Gestionar mods"
        link="/admin/mods"
        description="Gestionar moderadores de la plataforma"
      />
      <ActionItem
        icon={<FiAward />}
        text={`Hall of Fame ${currentTournament.name.replace("Temporada ", "T")}`}
        link={`/admin/tournament/${currentTournament.id}/hall-of-fame`}
        description="Gestionar el Hall of Fame de la temporada"
      />
    </Content>
  );
};

const ActionItem = ({ icon, text, link, description }) => (
  <div className="options">
    <div className="icon">{icon}</div>
    <ButtonModern
      text={text}
      link={link}
      marginTop="0.5rem"
      marginBottom="0.5rem"
      fontSize="1.2em"
    />
    <p>{description}</p>
  </div>
);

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

export default AdminHome;
