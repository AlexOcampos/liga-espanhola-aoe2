import React, { useState } from "react";
import styled from "styled-components";

const CalendarHome = ({ startDate, endDate, periods, milestones }) => {
  const [selectedMilestones, setSelectedMilestones] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [showLegend, setShowLegend] = useState(true);
  const togglePeriods = () => {
    setShowLegend(!showLegend);
  };

  const parseDate = (dateStr) => {
    const [datePart, timePart] = dateStr.split(" ");
    const [day, month, year] = datePart.split("-").map(Number);
    const [hours, minutes, seconds] = timePart.split(":").map(Number);
    return new Date(year, month - 1, day, hours, minutes, seconds);
  };

  const start = parseDate(startDate);
  const end = parseDate(endDate);

  const getWeeksArray = () => {
    const oneDay = 24 * 60 * 60 * 1000;
    // Ajusta el día de inicio de la semana para que sea lunes en lugar de domingo
    let startDayOfWeek = start.getDay() - 1;
    // Si getDay() devuelve 0 (domingo), lo tratamos como el último día de la semana
    startDayOfWeek = startDayOfWeek === -1 ? 6 : startDayOfWeek;
    const adjustedStartDate = new Date(
      start.getTime() - startDayOfWeek * oneDay
    );
    const weeks = [];

    for (
      let date = new Date(adjustedStartDate);
      date < end;
      date = new Date(date.getTime() + 7 * oneDay)
    ) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const day = new Date(date.getTime() + i * oneDay);
        if (day >= start && day <= end) {
          week.push(day);
        } else {
          week.push(null);
        }
      }
      weeks.push(week);
    }

    return weeks;
  };

  const getMilestonesForDate = (date) => {
    if (!date) return [];

    return milestones.filter((milestone) => {
      const milestoneDate = parseDate(milestone.date);
      return milestoneDate.toDateString() === date.toDateString();
    });
  };

  const formatDate = (date) => {
    const days = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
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

    const weekDay = days[date.getDay()];
    const monthDay = date.getDate();
    const month = months[date.getMonth()];

    return `${weekDay} ${monthDay.toString().padStart(2, "0")}/${month}`;
  };

  const handleDayClick = (day) => {
    const dayMilestones = getMilestonesForDate(day);
    setSelectedDate(formatDate(day));
    setSelectedMilestones(dayMilestones);
  };

  const getColorForDate = (date, hasMilestone) => {
    for (const period of periods) {
      const periodStart = parseDate(period.startDate);
      const periodEnd = parseDate(period.endDate);

      if (date >= periodStart && date <= periodEnd) {
        const color = period.color || "transparent";
        return hasMilestone ? color : color + "33"; // "33" representa la transparencia del 20%
      }
    }
    return "transparent";
  };

  const weeks = getWeeksArray();

  const getMonthAbbreviation = (date) => {
    const monthAbbreviations = [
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
    return monthAbbreviations[date.getMonth()];
  };

  return (
    <Wrapper>
      <Column>
        <h4>Calendario</h4>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} style={{ display: "flex" }}>
            {week.map((day, dayIndex) => (
              <DayContainer
                key={dayIndex}
                onClick={() => day && handleDayClick(day)}
              >
                {day && day.getDate() === 1 && (
                  <MonthBar>
                    <MonthLabel>{getMonthAbbreviation(day)}</MonthLabel>
                  </MonthBar>
                )}
                <DayBox
                  style={{
                    backgroundColor: day
                      ? getColorForDate(
                          day,
                          getMilestonesForDate(day).length > 0
                        )
                      : "transparent",
                  }}
                >
                  {day ? day.getDate() : ""}
                  {getMilestonesForDate(day).length > 0 && (
                    <MilestoneIndicator />
                  )}
                </DayBox>
              </DayContainer>
            ))}
          </div>
        ))}
      </Column>
      <Column>
        <Content>
          <h3>{selectedDate}</h3>
          {selectedMilestones.length > 0 && (
            <div style={{ marginTop: "1rem" }}>
              <h5>Eventos</h5>
            </div>
          )}
          {selectedMilestones.map((milestone, index) => (
            <MilestoneSummary key={index}>
              <MilestoneIndicatorSummary />
              {milestone.name}
            </MilestoneSummary>
          ))}
          {selectedDate ? (
            <div style={{ marginTop: "1rem" }}>
              <h5>Partidos</h5>
              <p>No hay partidos para hoy</p>
            </div>
          ) : (
            <div style={{ marginTop: "1rem" }}>
              <h5>Notas</h5>
              <p>Selecciona un día para ver los partidos y eventos.</p>
              <p>El punto amarillo 🟡 indica que hay un evento ese día.</p>
              <p>
                Si el día está resaltado, quiere decir que hay eventos o
                partidos.
              </p>
            </div>
          )}
        </Content>
        <Legend>
          <div className="title" onClick={togglePeriods}>
            <i>Leyenda</i>
          </div>
          {showLegend &&
            periods.map(
              (period, periodIndex) =>
                period.name && (
                  <Label
                    key={periodIndex}
                    style={{ backgroundColor: period.color }}
                  >
                    {period.name}
                  </Label>
                )
            )}
        </Legend>
      </Column>
    </Wrapper>
  );
};

const Content = styled.div`
  margin-left: 1rem;
  padding: 1rem;
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: start;
  overflow: hidden;
  margin-bottom: 2rem;
`;

const MilestoneSummary = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  margin: 0.5rem;
`;

const MilestoneIndicatorSummary = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: yellow;
  margin-right: 0.5rem;
`;

const MilestoneIndicator = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: yellow;
  position: absolute;
  top: 20px;
  right: 20px;

  @media (max-width: 1000px) {
    width: 7px;
    height: 7px;
    top: 6px;
    right: 6px;
  }
`;

const Label = styled.div`
  padding: 0.2rem;
  border-radius: 0.75rem;
`;
const Legend = styled.div`
  position: absolute;
  bottom: 0;
  left: 1.5rem;
  display: flex;
  height: 3vh;
  .title {
    cursor: pointer;
  }

  * {
    margin-right: 0.8rem;
  }
`;

const Column = styled.div`
  width: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-height: 50vh;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;

  h4 {
    width: 100%;
    display: flex;
  }
  @media (max-width: 1270px) {
    width: 100%;
  }
`;

const Wrapper = styled.section`
  display: flex;
  width: 100%;

  border: 1px solid var(--clr-grey-9);
  border-radius: 0.75rem;
  padding: 1rem;
  //margin: 1vh;

  @media (max-width: 1270px) {
    flex-direction: column;
  }
`;

const DayContainer = styled.div`
  display: flex;
  align-items: center;
  position: relative;
`;

const MonthBar = styled.div`
  position: absolute;
  left: 0px;
  width: 15px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MonthLabel = styled.span`
  transform: rotate(-90deg);
  color: var(--clr-white);
  font-size: 10px;
`;

const DayBox = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 5px;
  margin: 1rem;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  @media (max-width: 1000px) {
    margin: 0.2rem;
    padding: 0.5rem;
  }
`;

export default CalendarHome;
