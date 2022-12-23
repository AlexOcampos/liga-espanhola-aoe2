import React from "react";
import styled from "styled-components";

const Calendar = ({ events, filterEvents }) => {
  const filter = filterEvents ? filterEvents : false;
  const now = new Date(new Date().setHours(0, 0, 0, 0));

  const filteredEvents = filter
    ? events.filter((event) => {
        const eventDate = new Date(new Date(event.date).setHours(0, 0, 0, 0));
        return eventDate.getTime() >= now.getTime();
      })
    : events;

  const first_event =
    filteredEvents && filteredEvents[0] ? filteredEvents[0].date : "";

  const first_event_date = first_event
    ? new Date(new Date(first_event).setHours(0, 0, 0, 0))
    : new Date();

  const getMonthName = (month) => {
    if (month === 0) return "Ene";
    if (month === 1) return "Feb";
    if (month === 2) return "Mar";
    if (month === 3) return "Abr";
    if (month === 4) return "May";
    if (month === 5) return "Jun";
    if (month === 6) return "Jul";
    if (month === 7) return "Ago";
    if (month === 8) return "Sep";
    if (month === 9) return "Oct";
    if (month === 10) return "Nov";
    if (month === 11) return "Dic";
  };

  const todayHasEvent = (events) => {
    const today = events.filter((event) => {
      const eventDate = new Date(new Date(event.date).setHours(0, 0, 0, 0));
      return eventDate.getTime() === now.getTime();
    });
    console.log(today);
    return today && today.length > 0 ? true : false;
  };

  console.log(`todayHasEvent? ${todayHasEvent(filteredEvents)}`);
  if (!todayHasEvent(filteredEvents)) {
    // Insert TODAY event
    filteredEvents.push({
      eventId: 0,
      date: now.toISOString(),
      eventDescs: [""],
    });
  }

  console.log(filteredEvents);

  filteredEvents.sort(function(a, b) {
    return (
      new Date(a.date).setHours(0, 0, 0, 0) -
      new Date(b.date).setHours(0, 0, 0, 0)
    );
  });

  console.log(filteredEvents);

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

          /* if (index > 3) {return "";} */
          return (
            <li key={event.eventId} className="event">
              <span className={today ? "dot-today" : "dot"}></span>
              <span>
                <b>
                  {today
                    ? "HOY"
                    : `${new Date(event.date).getDate()}/${getMonthName(
                        new Date(event.date).getMonth()
                      )}`}
                </b>
              </span>
              {event.eventDescs.map((desc, index) => {
                return <span key={`${event.eventId}-${index}`}>{desc}</span>;
              })}
              {event.eventDescs.length === 1 ? <span>&nbsp;</span> : ""}
              <span></span>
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

  .today {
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
