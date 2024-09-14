import React from "react";
import styled from "styled-components";

const Calendar = ({ events, filterEvents }) => {
  console.log(events);
  const filter = filterEvents ? filterEvents : false;
  const now = new Date(new Date().setHours(0, 0, 0, 0));

  // Filtramos los eventos según si queremos solo los eventos futuros
  const filteredEvents = filter
    ? events.filter((event) => {
        const eventDate = new Date(new Date(event.date).setHours(0, 0, 0, 0));
        return eventDate.getTime() >= now.getTime();
      })
    : events;

  const getMonthName = (month) => {
    const months = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    return months[month];
  };

  const todayHasEvent = (events) => {
    const today = events.filter((event) => {
      const eventDate = new Date(new Date(event.date).setHours(0, 0, 0, 0));
      return eventDate.getTime() === now.getTime();
    });
    return today && today.length > 0;
  };

  // Si no hay eventos hoy, añadimos uno para representar el día de hoy
  if (!todayHasEvent(filteredEvents)) {
    filteredEvents.push({
      eventId: 0,
      date: now.toISOString(),
      name: "",
    });
  }

  // Ordenamos los eventos por fecha
  filteredEvents.sort((a, b) => {
    return (
      new Date(a.date).setHours(0, 0, 0, 0) -
      new Date(b.date).setHours(0, 0, 0, 0)
    );
  });

  return (
    <Wrapper>
      {filteredEvents.length > 0 ? <div className="line"></div> : ""}
      <ul>
        {filteredEvents.length === 0 ? <p>La liga ha terminado</p> : ""}
        {filteredEvents.map((event, index) => {
          const event_date = new Date(
            new Date(event.date).setHours(0, 0, 0, 0)
          );
          const today = now.getTime() === event_date.getTime();

          return (
            <li key={index} className="event">
              <span className={today ? "dot-today" : "dot"}></span>
              <span>
                <b>
                  {today
                    ? "HOY"
                    : `${event_date.getDate()}/${getMonthName(
                        event_date.getMonth()
                      )}`}
                </b>
              </span>
              <span>{event.name}</span>
              <span>&nbsp;</span>
            </li>
          );
        })}
      </ul>
    </Wrapper>
  );
};

const Wrapper = styled.section`
  color: black;
  width: 100%;
  display: flex;
  flex-direction: row;
  overflow-y: auto;

  ::-webkit-scrollbar {
    -webkit-appearance: none;
  }

  ::-webkit-scrollbar:vertical {
    width: 10px;
  }

  ::-webkit-scrollbar-button:increment,
  ::-webkit-scrollbar-button {
    display: none;
  }

  ::-webkit-scrollbar:horizontal {
    height: 10px;
  }

  ::-webkit-scrollbar-thumb {
    background-color: #797979;
    border-radius: 20px;
    border: 2px solid #f1f2f3;
  }

  ::-webkit-scrollbar-track {
    border-radius: 10px;
  }

  ul {
    display: flex;
    flex-direction: row;
    padding-top: 1rem;
  }
  .event {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 8rem;
    margin-left: 0.8rem;
    height: 10rem;
    justify-content: flex-start;
    margin-top: 0.5rem;
    span {
      text-align: center;
    }
  }

  .line {
    margin-top: 1rem;
    border-top: 1px solid var(--clr-grey-10);
    position: absolute;
    width: 180vw;
  }

  .dot-today {
    position: relative;
    top: -10%;
    height: 18px;
    width: 18px;
    background-color: var(--clr-violet);
    border-radius: 50%;
    display: inline-block;
    border: solid 1px var(--clr-grey-10);
  }

  .dot {
    position: relative;
    top: -10%;
    height: 18px;
    width: 18px;
    background-color: var(--clr-grey-10);
    border-radius: 50%;
    display: inline-block;
  }
`;

export default Calendar;
