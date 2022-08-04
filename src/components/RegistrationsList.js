import React from "react";
import styled from "styled-components";

import { useRegistrationsContext } from "../context/registrations_context";

import RegistrationsItem from "./RegistrationsItem";

const RegistrationsList = () => {
  const { regInProgress, regError, regCompleted, registrations } =
    useRegistrationsContext();

  const pending_regs = registrations.filter(
    (reg) => reg.reg_status === 1
  ).length;

  return (
    <Wrapper>
      <Wrapper className="page section section-center">
        <div className={`${regInProgress ? "loading" : "not-loading"}`}>
          <div className="lds-dual-ring"></div>
        </div>
        <div className={regError ? "error" : "not-error"}>
          Ha ocurrido un error cargando los inscritos
        </div>
        <div className={`register-list ${regCompleted ? "" : "not-loaded"}`}>
          <div className="counter">
            {registrations.length} <span>registrados</span>{" "}
            <span className="small">
              ({pending_regs} pendientes de validar)
            </span>
          </div>
          {registrations.map((registration) => {
            return (
              <RegistrationsItem
                registration={registration}
                key={registration.id}
              />
            );
          })}
        </div>
      </Wrapper>
    </Wrapper>
  );
};

const Wrapper = styled.article`
  display: grid;
  gap: 4rem;

  .counter {
    font-size: 4rem;
    span {
      font-size: 2rem;
    }
  }
  .small {
    font-size: 1rem !important;
  }
  .not-loaded,
  .not-error,
  .not-loading {
    display: none;
  }

  .lds-dual-ring {
    display: inline-block;
    width: 80px;
    height: 80px;
  }
  .lds-dual-ring:after {
    content: " ";
    display: block;
    width: 64px;
    height: 64px;
    margin: 8px;
    border-radius: 50%;
    border: 6px solid #fff;
    border-color: #fff transparent #fff transparent;
    animation: lds-dual-ring 1.2s linear infinite;
  }
  @keyframes lds-dual-ring {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;

export default RegistrationsList;
