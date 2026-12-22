import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import RecSection from "./RecSection";

const MATCH_ID = "11111111-1111-1111-1111-111111111111";
const GAME_ID_1 = "22222222-2222-2222-2222-222222222222";
const baseGames = [
  {
    sequence: 1,
    gameId: GAME_ID_1,
    map: "Arabia",
    gameRec: `match_${MATCH_ID}_game_${GAME_ID_1}_raw.aoe2record`,
  },
  { sequence: 2, map: "Arena", gameRec: "" },
  { sequence: 3, map: "", gameRec: "" },
];

const getDownloadUrl = (mId, gId) =>
  `https://api.example/api/v1/matches/download/${mId}/game/${gId}`;

describe("RecSection", () => {
  test("renders nothing for public users when no replays are uploaded", () => {
    const { container } = render(
      <RecSection
        matchId={MATCH_ID}
        isPublic={true}
        games={[{ sequence: 1, gameRec: "" }]}
        getDownloadUrl={getDownloadUrl}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  test("renders only public download links for public users when replays exist", () => {
    render(
      <RecSection
        matchId={MATCH_ID}
        isPublic={true}
        games={baseGames}
        getDownloadUrl={getDownloadUrl}
      />
    );

    expect(screen.getByText("Partida 1")).toBeInTheDocument();
    expect(screen.queryByText("Partida 2")).not.toBeInTheDocument();
    expect(screen.queryByText("Subir rec")).not.toBeInTheDocument();
    expect(screen.queryByText("Reemplazar")).not.toBeInTheDocument();

    const downloadLink = screen.getByRole("link", { name: /descargar/i });
    expect(downloadLink).toHaveAttribute(
      "href",
      `https://api.example/api/v1/matches/download/${MATCH_ID}/game/${GAME_ID_1}`
    );
  });

  test("validates file client-side and uploads valid .aoe2record for participants", async () => {
    const onUploadRec = jest.fn().mockResolvedValue({
      gameId: "33333333-3333-3333-3333-333333333333",
      filename: "match_1_game_3_raw.aoe2record",
    });

    render(
      <RecSection
        matchId={MATCH_ID}
        isPublic={false}
        games={baseGames}
        division={{ name: "Paladines 1" }}
        onUploadRec={onUploadRec}
        getDownloadUrl={getDownloadUrl}
      />
    );

    expect(screen.getByText("Partida 1")).toBeInTheDocument();
    expect(screen.getByText("Partida 2")).toBeInTheDocument();
    expect(screen.getByText("Partida 3")).toBeInTheDocument();
    expect(screen.getByText("#paladines-1-recs")).toBeInTheDocument();

    const input2 = screen.getByLabelText("Subir rec Partida 2");
    fireEvent.change(input2, {
      target: { files: [new File(["nope"], "bad.txt", { type: "text/plain" })] },
    });
    expect(onUploadRec).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Solo se permiten archivos \.aoe2record/i)
    ).toBeInTheDocument();

    const validFile = new File(["replay-bytes"], "game2.aoe2record", {
      type: "application/octet-stream",
    });
    fireEvent.change(input2, { target: { files: [validFile] } });

    await waitFor(() => {
      expect(onUploadRec).toHaveBeenCalledWith(baseGames[1], validFile);
    });
    expect(
      await screen.findByText(/Rec subida correctamente/i)
    ).toBeInTheDocument();
  });
});
