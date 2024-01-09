import React, { useState } from "react";
import styled from "styled-components";

const CalendarHome = ({ startDate, endDate, periods }) => {
  const [showPeriods, setShowPeriods] = useState(false);
  const togglePeriods = () => {
    setShowPeriods(!showPeriods);
  };

  const parseDate = (dateStr) => {
    const [datePart, timePart] = dateStr.split(" ");
    const [day, month, year] = datePart.split("-").map(Number);
    const [hours, minutes, seconds] = timePart.split(":").map(Number);
    return new Date(year, month - 1, day, hours, minutes, seconds);
  };

  const start = parseDate(startDate);
  const end = parseDate(endDate);
  console.log(start);
  console.log(end);

  const getWeeksArray = () => {
    const oneDay = 24 * 60 * 60 * 1000;
    const startDayOfWeek = start.getDay();
    const adjustedStartDate = new Date(
      start.getTime() - startDayOfWeek * oneDay
    );
    const weeks = [];

    console.log(startDayOfWeek);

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

  const getColorForDate = (date) => {
    for (const period of periods) {
      const periodStart = parseDate(period.startDate);
      const periodEnd = parseDate(period.endDate);

      if (date >= periodStart && date <= periodEnd) {
        return period.color || "transparent";
      }
    }
    return "transparent";
  };

  const weeks = getWeeksArray();
  console.log(weeks);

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
        <h3>Calendario</h3>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} style={{ display: "flex" }}>
            {week.map((day, dayIndex) => (
              <DayContainer key={dayIndex}>
                {day && day.getDate() === 1 && (
                  <MonthBar>
                    <MonthLabel>{getMonthAbbreviation(day)}</MonthLabel>
                  </MonthBar>
                )}
                <DayBox
                  style={{
                    backgroundColor: day ? getColorForDate(day) : "transparent",
                  }}
                >
                  {day ? day.getDate() : ""}
                </DayBox>
              </DayContainer>
            ))}
          </div>
        ))}
      </Column>
      <Column>
        <Content></Content>
        <Legend>
          <div className="title" onClick={togglePeriods}>
            Leyenda
          </div>
          {showPeriods &&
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

const Content = styled.div``;

const Label = styled.div`
  padding: 0.2rem;
  border-radius: 0.75rem;
`;
const Legend = styled.div`
  .title {
    cursor: pointer;
  }
`;

const Column = styled.div`
  width: 50%;
  border: 1px solid white;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-height: 50vh;
  overflow-y: auto;

  h3 {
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
  margin: 2vh;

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
  left: -2px; // Ajusta según sea necesario
  width: 15px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MonthLabel = styled.span`
  transform: rotate(-90deg);
  color: var(--clr-white); // o el color que prefieras
`;

const DayBox = styled.div`
  width: 30px;
  height: 30px;
  border-radius: 5px;
  margin: 1rem;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export default CalendarHome;
