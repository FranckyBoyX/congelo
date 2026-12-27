import { beforeEach, expect, test } from "bun:test";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { App } from "../src/App";
import { type Call, fakeServer } from "./fakeServer";

const items = [
  { id: 1, name: "Pain", quantity: 0, frozenOn: "2026-12-02" },
  { id: 2, name: "Épinards", quantity: 1, frozenOn: "2026-06-03" },
];
let calls: Call[];

beforeEach(() => {
  calls = fakeServer();
});

async function open(data: unknown = items, status = 200) {
  render(<App />);
  await waitFor(() => expect(calls.length).toBe(1));
  await act(async () => calls[0].reply(status, data));
}

const rows = () => screen.getAllByRole("listitem").map((row) => row.querySelector(".name")?.textContent);

test("sorts oldest first by default, then by name", async () => {
  await open();
  expect(rows()).toEqual(["Épinards", "Pain"]);
  fireEvent.click(screen.getByRole("button", { name: "↕ Plus anciens" }));
  expect(screen.getByRole("button", { name: "↕ Nom" })).toBeTruthy();
  expect(rows()).toEqual(["Épinards", "Pain"]);
});

test("name order differs from date order", async () => {
  await open([
    { id: 1, name: "Pain", quantity: 1, frozenOn: "2026-01-01" },
    { id: 2, name: "Épinards", quantity: 1, frozenOn: "2026-06-03" },
  ]);
  expect(rows()).toEqual(["Pain", "Épinards"]);
  fireEvent.click(screen.getByRole("button", { name: "↕ Plus anciens" }));
  expect(rows()).toEqual(["Épinards", "Pain"]);
});

test("an empty batch can only be trashed or restocked", async () => {
  await open();
  const minus = screen.getByRole("button", { name: "Enlever un : Pain" }) as HTMLButtonElement;
  expect(minus.disabled).toBe(true);
  expect(screen.getByRole("button", { name: "Supprimer : Pain" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Supprimer : Épinards" })).toBeNull();
});

test("trash deletes the batch", async () => {
  await open();
  fireEvent.click(screen.getByRole("button", { name: "Supprimer : Pain" }));
  await waitFor(() => expect(calls.length).toBe(2));
  expect(calls[1]).toMatchObject({ method: "DELETE", url: "/api/items/1" });
  await act(async () => calls[1].reply(204));
  expect(rows()).toEqual(["Épinards"]);
});

test("says when the freezer is empty", async () => {
  await open([]);
  expect(screen.getByText("Le congélo est vide.")).toBeTruthy();
});

test("a failed load is not shown as an empty freezer", async () => {
  await open({}, 500);
  expect(screen.getByRole("alert").textContent).toBe("Impossible de joindre le congélo.");
  expect(screen.queryByText("Le congélo est vide.")).toBeNull();
});

test("the round + opens the form and Annuler closes it", async () => {
  await open();
  fireEvent.click(screen.getByRole("button", { name: "Ajouter un aliment" }));
  expect(screen.getByRole("button", { name: "Mettre au congélo" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
  expect(screen.queryByRole("button", { name: "Mettre au congélo" })).toBeNull();
});
