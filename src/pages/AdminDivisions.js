import React, { useState, useEffect } from "react";
import axios from "axios";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useNavContext } from "../context/nav_context";
import { list_of_divisions_url } from "../utils/constants";
import { TfiAngleLeft } from "react-icons/tfi";

const AdminDivisions = () => {
  const { user } = useNavContext();

  const [divisionsInProgress, setDivisionsInProgress] = useState(true);
  const [divisionsError, setDivisionsError] = useState(false);
  const [divisionsCompleted, setDivisionsCompleted] = useState(false);
  const [divisions, setDivisions] = useState([]);

  useEffect(() => {
    loadDivisions();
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

  if (!user) {
    console.log(user);
    return (
      <Wrapper className="page section section-center">
        Debes iniciar sesión para acceder a esta página.
      </Wrapper>
    );
  }

  if (user.isAdmin !== 1) {
    return (
      <Wrapper className="page section section-center">
        Lo siento majete pero estás intentando acceder a donde no debes.
      </Wrapper>
    );
  }

  if (divisionsInProgress) {
    return (
      <Wrapper>
        <div className="loading">
          <div className="lds-dual-ring"></div>
        </div>
      </Wrapper>
    );
  }

  if (divisionsError) {
    return (
      <Wrapper>
        <div className="error">
          Ha ocurrido un error cargando las divisiones
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <article>
        <div className="title">
          <h2>Admin divisions</h2>
          <div className="underline"></div>
        </div>
        <div className="other-options">
          <Link to="/admin/" className="btn">
            <TfiAngleLeft />
            Admin Home
          </Link>
        </div>
        <div>
          {divisions.map((division) => {
            return (
              <Division key={division.divisionId}>
                <img src={division.image} alt={division.name} />
                <div className="div-name">
                  <span>{division.name}</span>
                </div>
                <div className="group-list">
                  {division.groups.map((group) => {
                    return (
                      <span key={`${division.divisionId}-${group.groupId}`}>
                        <Link to={`/admin/group/${group.groupId}`}>
                          {group.name}
                        </Link>
                      </span>
                    );
                  })}
                </div>
              </Division>
            );
          })}
        </div>
      </article>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  .title {
    margin-bottom: 4rem;
  }
  .error {
    width: 100%;
    height: 60vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .other-options {
    margin-bottom: 4rem;
  }
`;
const Division = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid var(--clr-grey-1);
  border-radius: 8px;
  padding: 1rem;
  img {
    width: 4rem;
    height: 4rem;
  }
  span {
    margin: 1.5rem;
    display: flex;
    align-items: center;
  }

  .div-name {
    min-width: 10rem;
  }

  .group-list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    span {
      margin-top: 0.3rem;
      margin-bottom: 0.3rem;
    }
  }
`;
export default AdminDivisions;
