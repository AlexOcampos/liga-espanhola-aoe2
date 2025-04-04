import React from "react";
import styled from "styled-components";
import { FaCaretDown } from "react-icons/fa";

const TournamentSelect = ({ tournaments, selectedId, onChange }) => (
  <SelectContainer>
    <Select value={selectedId || ""} onChange={onChange}>
      {tournaments.map((tournament) => (
        <option key={tournament.tournamentId} value={tournament.tournamentId}>
          {tournament.name}
        </option>
      ))}
    </Select>
    <FaCaretDown />
  </SelectContainer>
);

const SelectContainer = styled.div`
  position: relative;
  width: 100%;

  svg {
    position: absolute;
    top: 50%;
    right: 1rem;
    transform: translateY(-50%);
    pointer-events: none;
    color: #ffffff;
  }
`;

const Select = styled.select`
  padding: 0.75rem 1rem;
  background-color: #2c2c2c;
  color: #ffffff;
  border: 1px solid #444444;
  border-radius: 4px;
  font-size: 1rem;
  margin-bottom: 1rem;
  width: 100%;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;

  &:focus {
    outline: none;
    border-color: #888888;
  }

  option {
    background-color: #2c2c2c;
    color: #ffffff;
  }
`;

export default TournamentSelect;
