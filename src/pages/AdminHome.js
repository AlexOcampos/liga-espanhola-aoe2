import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { ButtonModern } from "../components";
import axios from "axios";
import { divisions_url } from "../utils/constants";

const AdminHome = () => {
  const [divisions, setDivisions] = useState([]);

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
  }, []);

  return (
    <main>
      <Wrapper className="page section section-center">
        <article>
          <div className="title">
            <h2>Admin Panel</h2>
            <div className="underline"></div>
          </div>
          <div className="options">
            <ButtonModern
              text="Inscripciones"
              link="/admin/registrations"
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            />
            <ButtonModern
              text="Grupos"
              link="/admin/groups"
              marginTop="0.5rem"
              marginBottom="0.5rem"
              fontSize="1.2em"
            />
          </div>

          <div className="title secondary-title">
            <h4>Clasificaciones y partidos</h4>
            <div className="underline"></div>
          </div>
          <div className="options">
            {divisions.map((div) => {
              return (
                <ButtonModern
                  text={div.name}
                  link={`/admin/classification/season/5/group/${div.id}`}
                  marginTop="0.5rem"
                  marginBottom="0.5rem"
                  fontSize="1.0em"
                  key={`button-division-${div.id}`}
                />
              );
            })}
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
