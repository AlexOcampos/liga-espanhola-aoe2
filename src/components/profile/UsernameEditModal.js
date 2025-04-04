import React from "react";
import styled from "styled-components";
import { TfiClose } from "react-icons/tfi";
import { InputFieldText } from "../";

const UsernameEditModal = ({ isOpen, onClose, username, onChange, onSave }) => {
  React.useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <Modal onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="close-icon" onClick={onClose}>
          <TfiClose />
        </div>
        <h3>Edita tu usuario</h3>
        <div className="input-group">
          <InputFieldText
            title="Usuario"
            id="username"
            name="username"
            value={username}
            onChange={onChange}
          />
        </div>
        <div className="save-btn" onClick={onSave}>
          Guardar cambios
        </div>
      </div>
    </Modal>
  );
};

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;

  .modal-content {
    background: var(--clr-grey-1);
    padding: 2rem;
    position: relative;
    width: 100%;
    max-width: 500px;
    border-radius: 12px;
    color: black;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  }

  .close-icon {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    cursor: pointer;
    font-size: 1.5rem;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.2s ease;

    &:hover {
      color: var(--clr-red-light);
      background-color: rgba(255, 0, 0, 0.1);
      transform: rotate(90deg);
    }
  }

  h3 {
    margin-bottom: 2rem;
    font-size: 1.5rem;
    text-align: center;
  }

  .input-group {
    margin: 1.5rem 0 2rem;
  }

  .save-btn {
    margin: 0 auto;
    display: block;
    padding: 0.8rem 2rem;
    font-size: 1.1rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.3s ease;
    background: var(--clr-primary);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    width: auto;
    min-width: 200px;
    text-align: center;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    }

    &:active {
      transform: translateY(0);
    }
  }

  @media (max-width: 768px) {
    .modal-content {
      padding: 1.5rem;
      margin: 1rem;
    }
  }
`;

export default UsernameEditModal;
