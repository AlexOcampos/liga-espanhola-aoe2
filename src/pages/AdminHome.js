import React from "react";
import styled from "styled-components";
import { ButtonModern } from "../components";
import { useNavContext } from "../context/nav_context";
import { current_tournament } from "../utils/constants";

const AdminHome = () => {
  const { user } = useNavContext();
  /* const [divisions, setDivisions] = useState([]);

  useEffect(() => {
    async function fetchData() {
      // You can await here
      try {
        const response = await axios.get(`${divisions_url}5`);
        const seasonDivision = response.data;
        setDivisions(seasonDivision);
      } catch (error) {
        console.log("Error loading de divisions");
      }
    }
    fetchData();
  }, []); */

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

  return (
    <main>
      <Wrapper className="page section section-center">
        <article>
          <div className="title">
            <h2>Admin Panel</h2>
            <div className="underline"></div>
          </div>
          <div className="options">
            <p>Hola {user.username}, estás guapísimo como siempre :)</p>
            <p>Que tengas un feliz día administrando la liga.</p>
          </div>
          <div className="options">
            <p>Gestionar las inscripciones de jugadores de la T8:</p>
            <ButtonModern
              text="Inscripciones"
              link={`/admin/registrations/${current_tournament}`}
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            />

            <p>Editar configuración de divisiones (players por grupo):</p>
            <ButtonModern
              text="Divisiones"
              link={`/admin/tournament/${current_tournament}`}
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            />

            <p>Crear partidos manualmente:</p>
            <ButtonModern
              text="Crear Partidos"
              link="/admin/matches"
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            />
            {/* <ButtonModern
              text="Grupos"
              link="/admin/groups"
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            /> */}
          </div>
        </article>
      </Wrapper>
    </main>
  );
};

const Wrapper = styled.section`
  display: grid;
  gap: 4rem;

  .secondary-title {
    margin-top: 3rem;
  }

  .options {
    margin-top: 3rem;
  }

  p {
    line-height: 2;
    max-width: 45em;
    margin: 0 auto;
    margin-top: 2rem;
  }
  .title {
    text-align: left;
  }
  .underline {
    margin-left: 0;
  }
  @media (min-width: 992px) {
    grid-template-columns: 1fr 1fr;
  }
`;
export default AdminHome;
