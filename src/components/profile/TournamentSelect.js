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
    <Caret>
      <FaCaretDown />
    </Caret>
  </SelectContainer>
);

const SelectContainer = styled.div`
  position: relative;
  width: 100%;
`;

const Caret = styled.div`
  position: absolute;
  top: 50%;
  right: 1rem;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--v-fg-muted);
  font-size: 12px;
`;

const Select = styled.select`
  width: 100%;
  padding: 0.7rem 1rem;
  background: rgba(255, 255, 255, 0.04);
  color: var(--v-fg);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  font-family: var(--v-font-body);
  font-size: 13px;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s ease;

  &:focus {
    border-color: var(--v-mint);
  }

  option {
    background: #1a1a1a;
    color: var(--v-fg);
  }
`;

export default TournamentSelect;
