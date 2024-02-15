import React from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";

const DivisionsList = ({ divisions }) => {
  if (!divisions) {
    return "No hay divisiones";
  }

  return (
    <Divisions>
      {divisions.map((division) => (
        <Link to={`/division/${division.divisionId}`} key={division.divisionId}>
          <img src={division.image} alt={division.name} />
        </Link>
      ))}
    </Divisions>
  );
};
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

export default DivisionsList;
