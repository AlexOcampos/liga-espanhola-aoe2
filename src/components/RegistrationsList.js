import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";

import {
  NOT_REGISTERED,
  PENDING,
  REV_IN_PROGRESS,
  APPROBED,
  REJECTED,
  BANNED,
  api_v3_list_of_clans,
} from "../utils/constants";
import { useRegistrationsContext } from "../context/registrations_context";
import { useTournamentData } from "../hooks/useTournamentData";

import RegistrationsItem from "./RegistrationsItem";

import {
  BsFillHandThumbsUpFill,
  BsFillHandThumbsDownFill,
  BsBanFill,
} from "react-icons/bs";
import { TbZoomFilled } from "react-icons/tb";
import { FaUserSlash, FaHourglass } from "react-icons/fa";

// Other filters
const NO_AOE2PROFILE = "NO_AOE2PROFILE";

const RegistrationsList = ({ tournamentId }) => {
  const [clans, setClans] = useState([]);
  const [clansInProgress, setClansInProgress] = useState(false);
  const [clansError, setClansError] = useState(false);
  const {
    loading: loadingTournaments,
    error: errorTournaments,
    tournaments,
  } = useTournamentData();

  const loadClans = async () => {
    try {
      setClansInProgress(true);
      setClansError(false);
      const response = await axios.get(api_v3_list_of_clans());
      if (response.status === 200) {
        const clans_list = response.data.sort((a, b) =>
          a.name > b.name ? 1 : -1
        );
        setClans(clans_list);
        setClansInProgress(false);
        setClansError(false);
        return true;
      } else {
        console.log(`(${response.status}) response: ${response.data}`);
        setClansInProgress(false);
        setClansError(true);
        return false;
      }
    } catch (error) {
      setClansInProgress(false);
      setClansError(true);
      return false;
    }
  };

  useEffect(() => {
    loadClans();
  }, []);

  const filters = [
    {
      status: NOT_REGISTERED,
      label: "no registrados en la temporada",
      icon: <FaUserSlash className="rss-icon" />,
      cssClass: "not-reg",
    },
    {
      status: PENDING,
      label: "Registros pendientes",
      icon: <FaHourglass className="rss-icon" />,
      cssClass: "reg-pend",
    },
    {
      status: REV_IN_PROGRESS,
      label: "Registros en revisión",
      icon: <TbZoomFilled className="rss-icon" />,
      cssClass: "reg-prog",
    },
    {
      status: APPROBED,
      label: "Registros aprobados",
      icon: <BsFillHandThumbsUpFill className="rss-icon" />,
      cssClass: "reg-acep",
    },
    {
      status: REJECTED,
      label: "Registros rechazados",
      icon: <BsFillHandThumbsDownFill className="rss-icon" />,
      cssClass: "reg-reje",
    },
    {
      status: BANNED,
      label: "Registros baneados",
      icon: <BsBanFill className="rss-icon" />,
      cssClass: "reg-ban",
    },
    {
      status: NO_AOE2PROFILE,
      label: "Sin perfil aoe2net",
      cssClass: "reg-reje",
    },
  ];

  const {
    regInProgress,
    regError,
    regCompleted,
    registrations,
    filterRegisters,
    resetFilterRegisters,
    allRegistrations,
    updateCurrentTournament,
    current_tournament,
  } = useRegistrationsContext();

  useEffect(() => {
    if (tournamentId !== current_tournament) {
      updateCurrentTournament(tournamentId);
    }
  }, [tournamentId, current_tournament, updateCurrentTournament]);

  const [filterSelected, setFilterSelected] = useState(PENDING);

  /* useEffect(() => {
    setFilterSelected(filterSelected);
    filterRegisters(filterSelected);
  }, []); */

  const setFilterRegisters = (status) => {
    setFilterSelected(status);
    filterRegisters(status);
  };

  const setResetFilterRegisters = () => {
    setFilterSelected("");
    resetFilterRegisters();
  };

  const filterRegistrationsByStatus = (status) => {
    if (status === NOT_REGISTERED) {
      return allRegistrations.filter(
        (reg) =>
          reg.tournamentHistory.filter((s) => s.tournamentId === tournamentId)
            .length === 0
      ).length;
    } else if (status === NO_AOE2PROFILE) {
      return allRegistrations.filter((reg) => {
        var regExp = /^\d+$/;
        return (
          (reg.aoe2ProfileId === null || !regExp.test(reg.aoe2ProfileId)) &&
          reg.tournamentHistory.filter(
            (s) => s.tournamentId === tournamentId && s.status !== REJECTED
          ).length > 0
        );
      }).length;
    } else {
      return allRegistrations.filter((reg) =>
        reg.tournamentHistory.some(
          (s) => s.tournamentId === tournamentId && s.status === status
        )
      ).length;
    }
  };

  return (
    <Wrapper>
      <Wrapper className="page  section-center">
        <div className={`${regInProgress ? "loading" : "not-loading"}`}>
          <div className="lds-dual-ring"></div>
        </div>
        <div className={regError ? "error" : "not-error"}>
          Ha ocurrido un error cargando los inscritos
        </div>
        <div className={`register-list ${regCompleted ? "" : "not-loaded"}`}>
          <RegListHeader>
            <div>
              {registrations.length} <span>jugadores</span>{" "}
            </div>
            <FiltersWrapper>
              {filters.map((filter) => (
                <span
                  key={filter.status}
                  title={filter.label}
                  className={`registry ${
                    filterSelected === filter.status ? "selected" : ""
                  } ${filter.cssClass}`}
                  onClick={() => setFilterRegisters(filter.status)}
                >
                  {filter.icon}
                  <span>
                    {filter.status === NO_AOE2PROFILE
                      ? "Sin perfil aoe2net"
                      : filterRegistrationsByStatus(filter.status)}
                  </span>
                </span>
              ))}
              <span
                className="registry reg-pend"
                onClick={(event) => setResetFilterRegisters()}
              >
                Borrar filtros
              </span>
            </FiltersWrapper>
          </RegListHeader>
          {registrations.map((registration) => {
            return (
              <RegistrationsItem
                registration={registration}
                tournamentId={tournamentId}
                key={`registration-${registration.playerId}`}
                clans={clans}
                clansInProgress={clansInProgress}
                clansError={clansError}
                tournaments={tournaments}
                loadingTournaments={loadingTournaments}
                errorTournaments={errorTournaments}
              />
            );
          })}
        </div>
      </Wrapper>
    </Wrapper>
  );
};

const Wrapper = styled.article`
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
    font-size: 0.8rem !important;
    span {
      font-size: 0.8rem;
    }
  }

  .registry:hover {
    filter: grayscale(40%);
  }

  .rss-icon {
    width: 1.5rem;
    margin: 0;
  }

  .selected {
    filter: grayscale(0%);
  }

  .not-reg {
    background-color: var(--clr-light-blue);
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

  .reg-ban {
    background-color: var(--clr-violet);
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

const RegListHeader = styled.div`
  font-size: 4rem;
  display: flex;
  span {
    font-size: 2rem;
  }
`;

export default RegistrationsList;
