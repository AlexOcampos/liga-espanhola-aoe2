import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import LeaderboardPage from "./LeaderboardPage";

jest.mock("axios", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  defaults: {
    headers: {
      common: {},
      post: {},
      put: {},
      delete: {},
    },
  },
}));
jest.mock("../context/nav_context", () => ({
  useNavContext: () => ({ user: null }),
}));
jest.mock("../components", () => ({
  Loading: () => <div>Loading...</div>,
}));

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

beforeEach(() => {
  axios.get.mockReset();
});

const SAMPLE_PLAYERS = [
  { playerId: "p1", username: "PlayerApproved", avgElo: 1800, currentElo: 1750, maxElo: 1850 },
  { playerId: "p2", username: "PlayerPending", avgElo: 1700, currentElo: 1680, maxElo: 1720 },
  { playerId: "p3", username: "PlayerInReview", avgElo: 1600, currentElo: 1580, maxElo: 1640 },
  { playerId: "p4", username: "PlayerRejected", avgElo: 1500, currentElo: 1490, maxElo: 1550 },
  { playerId: "p5", username: "PlayerNotRegistered", avgElo: 1400, currentElo: 1380, maxElo: 1420 },
];

const renderPage = () =>
  render(
    <MemoryRouter>
      <LeaderboardPage />
    </MemoryRouter>
  );

test("marks players registered in an open tournament and filters by them", async () => {
  axios.get.mockImplementation((url) => {
    if (url.includes("/api/v1/player/leaderboard")) {
      return Promise.resolve({
        data: { items: SAMPLE_PLAYERS, meta: { playersWithData: 5, playersWithoutData: 0 } },
      });
    }
    if (url.includes("/api/v1/clans/")) {
      return Promise.resolve({ status: 200, data: [] });
    }
    if (url.includes("/api/v1/tournament/t12/players")) {
      return Promise.resolve({
        data: [
          { playerId: "p1", status: "APPROBED" },
          { playerId: "p2", status: "PENDING" },
          { playerId: "p3", status: "REV_IN_PROGRESS" },
          { playerId: "p4", status: "REJECTED" },
        ],
      });
    }
    if (url.includes("/api/v1/tournament/")) {
      return Promise.resolve({
        data: [
          { tournamentId: "t11", name: "Temporada 11", status: "on going" },
          { tournamentId: "t12", name: "Temporada 12", status: "registers" },
        ],
      });
    }
    return Promise.resolve({ data: [] });
  });

  renderPage();

  expect(await screen.findByText("PlayerApproved")).toBeInTheDocument();

  const rowApproved = screen.getByText("PlayerApproved").closest("tr");
  const rowPending = screen.getByText("PlayerPending").closest("tr");
  const rowInReview = screen.getByText("PlayerInReview").closest("tr");
  const rowRejected = screen.getByText("PlayerRejected").closest("tr");
  const rowNotReg = screen.getByText("PlayerNotRegistered").closest("tr");

  expect(within(rowApproved).getByText("✓ Inscrito")).toBeInTheDocument();
  expect(within(rowPending).getByText("✓ Inscrito")).toBeInTheDocument();
  expect(within(rowInReview).getByText("✓ Inscrito")).toBeInTheDocument();
  expect(within(rowRejected).queryByText("✓ Inscrito")).not.toBeInTheDocument();
  expect(within(rowNotReg).queryByText("✓ Inscrito")).not.toBeInTheDocument();

  const filterChip = screen.getByRole("button", {
    name: /Inscritos Temporada 12 \(3\)/,
  });
  fireEvent.click(filterChip);

  expect(screen.getByText("PlayerApproved")).toBeInTheDocument();
  expect(screen.getByText("PlayerPending")).toBeInTheDocument();
  expect(screen.getByText("PlayerInReview")).toBeInTheDocument();
  expect(screen.queryByText("PlayerRejected")).not.toBeInTheDocument();
  expect(screen.queryByText("PlayerNotRegistered")).not.toBeInTheDocument();
});

test("hides badges and filter chip when no tournament is in registration period", async () => {
  axios.get.mockImplementation((url) => {
    if (url.includes("/api/v1/player/leaderboard")) {
      return Promise.resolve({
        data: { items: SAMPLE_PLAYERS, meta: { playersWithData: 5, playersWithoutData: 0 } },
      });
    }
    if (url.includes("/api/v1/clans/")) {
      return Promise.resolve({ status: 200, data: [] });
    }
    if (url.includes("/api/v1/tournament/")) {
      return Promise.resolve({
        data: [
          { tournamentId: "t11", name: "Temporada 11", status: "on going" },
          { tournamentId: "t12", name: "Temporada 12", status: "registers-closed" },
        ],
      });
    }
    return Promise.resolve({ data: [] });
  });

  renderPage();

  expect(await screen.findByText("PlayerApproved")).toBeInTheDocument();
  expect(screen.queryByText("✓ Inscrito")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Inscritos/ })).not.toBeInTheDocument();
});

test("still renders leaderboard when tournaments or players requests fail", async () => {
  axios.get.mockImplementation((url) => {
    if (url.includes("/api/v1/player/leaderboard")) {
      return Promise.resolve({
        data: { items: SAMPLE_PLAYERS, meta: { playersWithData: 5, playersWithoutData: 0 } },
      });
    }
    if (url.includes("/api/v1/clans/")) {
      return Promise.resolve({ status: 200, data: [] });
    }
    if (url.includes("/api/v1/tournament/")) {
      return Promise.reject(new Error("network error"));
    }
    return Promise.resolve({ data: [] });
  });

  renderPage();

  expect(await screen.findByText("PlayerApproved")).toBeInTheDocument();
  expect(screen.queryByText("✓ Inscrito")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Inscritos/ })).not.toBeInTheDocument();
});
