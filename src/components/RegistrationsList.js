import React, { useState } from "react";
import styled from "styled-components";

import {
  current_season,
  NEW_USER,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
} from "../utils/constants";
import { useRegistrationsContext } from "../context/registrations_context";

import RegistrationsItem from "./RegistrationsItem";

// Other filters
const NO_AOE2PROFILE = "NO_AOE2PROFILE";

const RegistrationsList = () => {
  const {
    regInProgress,
    regError,
    regCompleted,
    registrations,
    filterRegisters,
    resetFilterRegisters,
    allRegistrations,
  } = useRegistrationsContext();
  const [filterSelected, setFilterSelected] = useState("");

  const pending_regs = allRegistrations.filter(
    (reg) =>
      reg.seasonInfo.filter(
        (s) => s.seasonId === current_season && s.status === NEW_USER
      ).length > 0
  ).length;
  const in_revision_regs = allRegistrations.filter(
    (reg) =>
      reg.seasonInfo.filter(
        (s) => s.seasonId === current_season && s.status === REV_IN_PROGRESS
      ).length > 0
  ).length;
  const accepted_regs = allRegistrations.filter(
    (reg) =>
      reg.seasonInfo.filter(
        (s) => s.seasonId === current_season && s.status === APPROBED
      ).length > 0
  ).length;
  const rejected_regs = allRegistrations.filter(
    (reg) =>
      reg.seasonInfo.filter(
        (s) => s.seasonId === current_season && s.status === REJECTED
      ).length > 0
  ).length;
  const no_aoe2net_link = allRegistrations.filter((reg) => {
    var regExp = /^\d+$/;
    return (
      (reg.aoe2ProfileId === null || !regExp.test(reg.aoe2ProfileId)) &&
      reg.seasonInfo.filter(
        (s) => s.seasonId === current_season && s.status !== REJECTED
      ).length > 0
    );
  }).length;

  const setFilterRegisters = (status) => {
    setFilterSelected(status);
    filterRegisters(status);
  };

  const setResetFilterRegisters = () => {
    setFilterSelected("");
    resetFilterRegisters();
  };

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
            <FiltersWrapper>
              <span
                className={`registry reg-pend ${
                  filterSelected === NEW_USER ? "selected" : ""
                }`}
                onClick={(event) => setFilterRegisters(NEW_USER)}
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_pending.png"
                  alt="pending"
                />
                <span>{pending_regs}</span>
              </span>

              <span
                className={`registry reg-prog ${
                  filterSelected === REV_IN_PROGRESS ? "selected" : ""
                }`}
                onClick={(event) => setFilterRegisters(REV_IN_PROGRESS)}
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_in-progress.png"
                  alt="pending"
                />
                <span>{in_revision_regs}</span>
              </span>

              <span
                className={`registry reg-acep ${
                  filterSelected === APPROBED ? "selected" : ""
                }`}
                onClick={(event) => setFilterRegisters(APPROBED)}
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_approbed.png"
                  alt="pending"
                />
                <span>{accepted_regs}</span>
              </span>

              <span
                className={`registry reg-reje ${
                  filterSelected === REJECTED ? "selected" : ""
                }`}
                onClick={(event) => setFilterRegisters(REJECTED)}
              >
                <img
                  className="rss-icon"
                  src="https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/reg_rejected.png"
                  alt="pending"
                />
                <span>{rejected_regs}</span>
              </span>

              <span
                className={`registry reg-reje ${
                  filterSelected === NO_AOE2PROFILE ? "selected" : ""
                }`}
                onClick={(event) => setFilterRegisters(NO_AOE2PROFILE)}
              >
                <span>Sin perfil aoe2net</span>
                <span>{no_aoe2net_link}</span>
              </span>

              <span
                className="registry reg-pend"
                onClick={(event) => setResetFilterRegisters()}
              >
                Borrar filtros
              </span>
            </FiltersWrapper>
          </div>
          {registrations.map((registration) => {
            return (
              <RegistrationsItem
                registration={registration}
                key={`registration-${registration.userId}`}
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

const FiltersWrapper = styled.div`
  display: flex;
  /* height: 40px; */
  .registry {
    cursor: pointer;
    border-radius: 16px;
    padding: 0.5rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-left: 1rem;
    margin-right: 1rem;
    margin-top: 0.5rem;
    filter: grayscale(100%);
    transition: filter 0.3s ease-in-out;
    cursor: pointer;
    background-color: var(--clr-black);
    font-size: 1rem;
    .rss-icon {
      margin: 0;
    }
    font-size: 0.8rem !important;
    span {
      font-size: 0.8rem;
    }
  }

  .registry:hover {
    filter: grayscale(40%);
  }

  .selected {
    filter: grayscale(0%);
  }

  .reg-pend {
    background-color: var(--clr-red-light);
  }

  .reg-acep {
    background-color: var(--clr-green-dark);
  }

  .reg-reje {
    background-color: var(--clr-primary-dark-2);
  }

  .reg-prog {
    background-color: var(--clr-orange-dark);
  }

  @media (max-width: 992px) {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    height: auto;
    .registry {
      margin-left: 0.3rem;
      margin-right: 0.3rem;
    }
  }
`;

export default RegistrationsList;
