import { Link } from "react-router-dom";
import styled from "styled-components";
import { SlArrowRightCircle, SlPaypal } from "react-icons/sl";
import { LiaDiscord } from "react-icons/lia";
import { CalendarHome } from "../components";

import React from "react";

import { discordUrl, current_tournament } from "../utils/constants";

const HomePage2024 = () => {
  return (
    <Wrapper>
      <Notifications>
        Inscripciones para la nueva temporada abiertas hasta el 1 de Marzo!
        <Link to={`/register/tournament/${current_tournament}`}>
          INSCRÍBETE AQUÍ
        </Link>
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
            <Link to={`/tournament/${current_tournament}`}>
              <button className="btn2">
                <SlArrowRightCircle />
                Leer más
              </button>
            </Link>
          </Column12>
        </Column8>
        <Column4>
          <RowVertical>
            <Column12Mini style={{ backgroundColor: "var(--clr-violet)" }}>
              <h4>Ayúdanos</h4>
              <p>
                Tanto para la web como para los premios, necesitamos tu apoyo.
              </p>
              <Link to={`/donations`}>
                <button className="btn2">
                  <SlPaypal /> Donar
                </button>
              </Link>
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
          startDate={"12-02-2024 00:00:00"}
          endDate={"09-05-2024 00:00:00"}
          periods={[
            {
              startDate: "12-02-2024 00:00:00",
              endDate: "01-03-2024 00:00:00",
              color: "#818d08",
              name: "Inscripciones",
            },
            {
              startDate: "01-03-2024 00:00:00",
              endDate: "04-03-2024 00:00:00",
              color: "#414141",
              name: "",
            },
            {
              startDate: "05-03-2024 00:00:00",
              endDate: "23-04-2024 23:59:00",
              color: "#FF0000",
              name: "Liga regular",
            },
            {
              startDate: "24-04-2024 00:00:00",
              endDate: "07-05-2024 23:59:00",
              color: "#5865f2",
              name: "Playoffs",
            },
          ]}
          milestones={[
            {
              date: "01-03-2024 00:00:00",
              name: "Cierre inscripciones",
            },
            {
              date: "05-03-2024 00:00:00",
              name: "Inicio de jornada 1",
            },
            {
              date: "12-03-2024 00:00:00",
              name: "Inicio de jornada 2",
            },
            {
              date: "19-03-2024 00:00:00",
              name: "Fin de jornada 1",
            },
            {
              date: "19-03-2024 00:00:00",
              name: "Inicio de jornada 3",
            },
            {
              date: "26-03-2024 00:00:00",
              name: "Fin de jornada 2",
            },
            {
              date: "26-03-2024 00:00:00",
              name: "Inicio de jornada 4",
            },
            {
              date: "02-04-2024 00:00:00",
              name: "Fin de jornada 3",
            },
            {
              date: "02-04-2024 00:00:00",
              name: "Inicio de jornadas 5, 6 y 7",
            },
            {
              date: "09-04-2024 00:00:00",
              name: "Fin de jornada 4",
            },
            {
              date: "23-04-2024 00:00:00",
              name: "Fin de jornadas 5, 6 y 7",
            },
            {
              date: "24-04-2024 00:00:00",
              name: "Arranque de playoffs",
            },
            {
              date: "07-05-2024 00:00:00",
              name: "Fin de playoffs",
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
    flex-wrap: wrap;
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

  @media (max-width: 1000px) {
    margin: 0rem;
  }
`;

export default HomePage2024;
