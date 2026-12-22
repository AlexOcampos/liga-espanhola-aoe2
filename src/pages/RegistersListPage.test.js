import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import RegistersListPage from "./RegistersListPage";

jest.mock("axios", () => ({ get: jest.fn() }));

beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = () => ({
      matches: false,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
  }
});

const T = "tournament-1";

const SAMPLE_CLANS = [
  {
    clanId: "clan-1",
    name: "Tercios",
    image: "https://example.com/tercios.png",
  },
  {
    clanId: "clan-none",
    name: "<No tengo clan>",
    image: "https://example.com/no-clan.png",
  },
];

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={[`/registers/${T}`]}>
      <Routes>
        <Route path="/registers/:tournamentId" element={<RegistersListPage />} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  axios.get.mockReset();
});

test("a player missing from his own tournamentHistory does not break the list", async () => {
  axios.get.mockImplementation((url) => {
    if (url.includes("/clans/")) {
      return Promise.resolve({ data: SAMPLE_CLANS });
    }
    if (url.includes("/tournament/")) {
      return Promise.resolve({
        data: [
          { playerId: "a", tournamentId: T, status: "APPROBED" },
          { playerId: "b", tournamentId: T, status: "PENDING" },
        ],
      });
    }
    return Promise.resolve({
      data: [
        {
          playerId: "a",
          username: "alice",
          tournamentHistory: [{ tournamentId: T, status: "APPROBED" }],
        },
        // registered in the tournament, but the entry is missing in the player
        { playerId: "b", username: "bob", tournamentHistory: [] },
      ],
    });
  });

  renderPage();

  expect(await screen.findByText("bob")).toBeInTheDocument();
  expect(screen.getByText("alice")).toBeInTheDocument();
  expect(screen.getByText("Aceptado")).toBeInTheDocument();
  expect(screen.getByText("Pendiente")).toBeInTheDocument();
  expect(screen.getByText("Ya somos 2 inscritos!!")).toBeInTheDocument();
  expect(screen.getByText(/aún quedan 1 inscripciones/)).toBeInTheDocument();
});

test("renders leaderboard-style player cell, Elos, and dashes for missing values", async () => {
  axios.get.mockImplementation((url) => {
    if (url.includes("/clans/")) {
      return Promise.resolve({ data: SAMPLE_CLANS });
    }
    if (url.includes("/tournament/")) {
      return Promise.resolve({
        data: [
          { playerId: "a", tournamentId: T, status: "APPROBED" },
          { playerId: "b", tournamentId: T, status: "PENDING" },
        ],
      });
    }
    return Promise.resolve({
      data: [
        {
          playerId: "a",
          username: "alice",
          discordAvatarURL: "https://example.com/alice.png",
          comunidadAutonoma: "madrid",
          clanId: "clan-1",
          aoe2AvgElo: 1450,
          aoe2CurrentElo: 1410,
          aoe2MaxElo: 1520,
          tournamentHistory: [{ tournamentId: T, status: "APPROBED" }],
        },
        {
          playerId: "b",
          username: "bob",
          clanId: "clan-none",
          aoe2AvgElo: null,
          aoe2CurrentElo: undefined,
          aoe2MaxElo: null,
          tournamentHistory: [{ tournamentId: T, status: "PENDING" }],
        },
      ],
    });
  });

  renderPage();

  expect(await screen.findByText("alice")).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "#" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Jugador" })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: /Rating/ })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: /Elo actual/ })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: /Elo máximo/ })).toBeInTheDocument();
  expect(screen.getByRole("columnheader", { name: "Estado" })).toBeInTheDocument();

  const aliceRow = screen.getByText("alice").closest("tr");
  expect(within(aliceRow).getByText("1450")).toBeInTheDocument();
  expect(within(aliceRow).getByText("1410")).toBeInTheDocument();
  expect(within(aliceRow).getByText("1520")).toBeInTheDocument();
  expect(within(aliceRow).getByRole("link", { name: "alice" })).toHaveAttribute(
    "href",
    "/player/a"
  );
  expect(within(aliceRow).getByRole("img", { name: "alice" })).toHaveAttribute(
    "src",
    "https://example.com/alice.png"
  );
  expect(within(aliceRow).getByText("Comunidad de Madrid")).toBeInTheDocument();
  expect(
    within(aliceRow).getByRole("img", { name: "Comunidad de Madrid" })
  ).toBeInTheDocument();
  expect(within(aliceRow).getByText("Tercios")).toBeInTheDocument();
  expect(within(aliceRow).getByRole("img", { name: "Tercios" })).toHaveAttribute(
    "src",
    "https://example.com/tercios.png"
  );

  const bobRow = screen.getByText("bob").closest("tr");
  expect(within(bobRow).getAllByText("—")).toHaveLength(3);
  expect(within(bobRow).queryByText("<No tengo clan>")).not.toBeInTheDocument();
});

test("empty registration list shows 0 inscritos without calling playerIds endpoint", async () => {
  axios.get.mockImplementation((url) => {
    if (url.includes("/clans/")) {
      return Promise.resolve({ data: SAMPLE_CLANS });
    }
    return Promise.resolve({ data: [] });
  });

  renderPage();

  expect(await screen.findByText("Ya somos 0 inscritos!!")).toBeInTheDocument();
  expect(screen.getByText(/aún quedan 0 inscripciones/)).toBeInTheDocument();
  expect(axios.get).toHaveBeenCalledTimes(2);
  expect(axios.get).not.toHaveBeenCalledWith(
    expect.stringContaining("playerIds=")
  );
});
