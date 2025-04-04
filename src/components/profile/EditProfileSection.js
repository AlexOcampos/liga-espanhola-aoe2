import React from "react";
import styled from "styled-components";
import { FaPen } from "react-icons/fa";

const EditProfileSection = ({ onEditUsername, onEditClan, onLogout }) => (
  <EditSection>
    <h4>Edita tus datos</h4>
    <div className="edit-options">
      <div className="option">
        <div className="icon-text" onClick={onEditUsername}>
          <FaPen />
          <span>Editar nombre de usuario</span>
        </div>
      </div>
      <div className="option">
        <div className="icon-text" onClick={onEditClan}>
          <FaPen />
          <span>Editar clan</span>
        </div>
      </div>
    </div>
    <button className="btn" onClick={onLogout}>
      Cerrar sesión
    </button>
  </EditSection>
);

const EditSection = styled.div`
  .edit-options {
    margin: 1rem 0;
  }

  .option {
    display: flex;
    align-items: center;
    margin: 0.5rem 0;

    .icon-text {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 4px;
      transition: all 0.2s ease;

      &:hover {
        color: var(--clr-red-light);
      }
    }

    span {
      font-size: 1rem;
    }
  }

  .btn {
    margin-top: 1rem;
  }
`;

export default EditProfileSection;
