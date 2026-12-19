import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import RegistersListPage from "./RegistersListPage";

jest.mock("axios", () => ({ get: jest.fn() }));

const T = "tournament-1";

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={[`/registers/${T}`]}>
      <Routes>
        <Route path="/registers/:tournamentId" element={<RegistersListPage />} />
      </Routes>
    </MemoryRouter>
  );

test("a player missing from his own tournamentHistory does not break the list", async () => {
  axios.get.mockImplementation((url) =>
    Promise.resolve({
      data: url.includes("/tournament/")
        ? [
            { playerId: "a", tournamentId: T, status: "APPROBED" },
            { playerId: "b", tournamentId: T, status: "PENDING" },
          ]
        : [
            {
              playerId: "a",
              username: "alice",
              tournamentHistory: [{ tournamentId: T, status: "APPROBED" }],
            },
            // registered in the tournament, but the entry is missing in the player
            { playerId: "b", username: "bob", tournamentHistory: [] },
          ],
    })
  );

  renderPage();

  expect(await screen.findByText("bob")).toBeInTheDocument();
  expect(screen.getByText("alice")).toBeInTheDocument();
  expect(screen.getByText("Aceptado")).toBeInTheDocument();
  expect(screen.getByText("Pendiente")).toBeInTheDocument();
  expect(screen.getByText("Ya somos 2 inscritos!!")).toBeInTheDocument();
  expect(screen.getByText(/aún quedan 1 inscripciones/)).toBeInTheDocument();
});
