import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import { useNavContext } from "../context/nav_context";
import { login_url, redirect_login_url, discordUrl } from "../utils/constants";
import { SlArrowRightCircle, SlPaypal } from "react-icons/sl";
import { LiaDiscord } from "react-icons/lia";
import { CalendarHome } from "../components";

const HomePage2024 = () => {
  const location = useLocation();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();
  const { accessToken, setAuthTokens } = useNavContext();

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
      <Notifications>
        Inscripciones para la nueva temporada abiertas hasta el 1 de Marzo!
        <Link to={`/register`}>INSCRÍBETE AQUÍ</Link>
      </Notifications>
      <Row>
        <Column8>
          <Column12>
            <Label>2024 - Split 1</Label>
            <h4>Temporada 8</h4>
            <p>
              Ya está aquí la nueva temporada, como siempre cargada de
              novedades. Preparad vuestros teclados y ratones porque la
              competencia será feroz.
            </p>
            <br />
            <br />
            <br />
            <br />
            <button className="btn2">
              <SlArrowRightCircle />
              <Link to={`/404`}>Leer más</Link>
            </button>
          </Column12>
        </Column8>
        <Column4>
          <RowVertical>
            <Column12Mini style={{ backgroundColor: "var(--clr-violet)" }}>
              <h4>Ayúdanos</h4>
              <p>
                Tanto para la web como para los premios, necesitamos tu apoyo.
              </p>
              <button className="btn2">
                <SlPaypal /> <Link to={`/donate`}>Donar</Link>
              </button>
            </Column12Mini>
            <Column12Mini style={{ borderColor: "var(--clr-violet)" }}>
              <h4>Únete a la comunidad</h4>
              <p>
                Únete a nuestro servidor de discord para estar al tanto de todas
                las novedades y torneos.
              </p>
              <button
                className="btn2"
                onClick={() => window.open(discordUrl, "_blank")}
              >
                <LiaDiscord /> Discord
              </button>
            </Column12Mini>
          </RowVertical>
        </Column4>
      </Row>
      <Row>
        <CalendarHome
          startDate={"29-01-2023 00:00:00"}
          endDate={"15-05-2023 00:00:00"}
          periods={[
            {
              startDate: "28-01-2023 00:00:00",
              endDate: "23-02-2023 00:00:00",
              color: "#818d08",
              name: "Inscripciones",
            },
            {
              startDate: "23-02-2023 00:00:00",
              endDate: "26-02-2023 00:00:00",
              color: "#414141",
              name: "",
            },
            {
              startDate: "26-02-2023 00:00:00",
              endDate: "15-04-2023 00:00:00",
              color: "#FF0000",
              name: "Liga regular",
            },
            {
              startDate: "15-04-2023 00:00:00",
              endDate: "15-05-2023 00:00:00",
              color: "#5865f2",
              name: "Playoffs",
            },
          ]}
          milestones={[
            {
              date: "23-02-2023 00:00:00",
              name: "Fin de inscripciones",
            },
            {
              date: "26-02-2023 00:00:00",
              name: "Inicio de jornada 1",
            },
            {
              date: "05-04-2023 00:00:00",
              name: "Inicio de jornada 2",
            },
            {
              date: "05-04-2023 00:00:00",
              name: "Fin de jornada 1",
            },
          ]}
        />
      </Row>
    </Wrapper>
  );
};

const Label = styled.div`
  background-color: var(--clr-violet);
  width: 8rem;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 1rem;
  margin-bottom: 1rem;
  border-radius: 0.75rem;
`;

const RowVertical = styled.section`
  display: flex;
  flex-direction: column;
  @media (max-width: 1000px) {
    flex-direction: row;
  }
`;

const Row = styled.section`
  display: flex;
  width: 100%;
  display: flex;
  padding: 1rem;
  flex-wrap: wrap;

  @media (max-width: 1000px) {
    flex-direction: column;
  }
`;

const Notifications = styled.section`
  display: flex;
  width: 100%;
  display: flex;
  padding: 1rem;
  flex-wrap: wrap;
  background-color: var(--clr-primary);
  display: flex;
  justify-content: center;
  align-items: center;

  a {
    margin-left: 1rem;
  }
  a:hover {
    color: var(--clr-primary-light-2);
  }

  @media (max-width: 800px) {
    flex-direction: column;
  }
`;

const Column12 = styled.div`
  border: 1px solid var(--clr-grey-9);
  border-radius: 0.75rem;
  padding: 1rem;
  height: 54vh;
  display: flex;
  flex-direction: column;
  margin: 1vh;
  justify-content: center;

  @media (max-width: 1000px) {
    width: 100%;
  }
`;

const Column12Mini = styled.div`
  border: 1px solid #2c2c2c;
  border-radius: 0.75rem;
  padding: 1rem;
  height: 26vh;
  display: flex;
  flex-direction: column;
  margin: 1vh;
  justify-content: center;

  @media (max-width: 1100px) {
    font-size: 0.8rem;

    h4 {
      font-size: 1rem;
    }
  }

  @media (max-width: 1000px) {
    width: 100%;
  }
`;

const Column8 = styled.div`
  width: 66%;
  padding: 1rem;
  @media (max-width: 1000px) {
    padding: 0.4rem;
    width: 100%;
  }
`;

const Column4 = styled.div`
  width: 33%;
  padding: 1rem;

  @media (max-width: 1000px) {
    padding: 0.4rem;
    width: 100%;
  }
`;

const Wrapper = styled.main`
  margin: 2rem;
`;

export default HomePage2024;
