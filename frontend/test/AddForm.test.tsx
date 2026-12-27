import { expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { AddForm } from "../src/AddForm";
import { todayLocal } from "../src/dates";
import type { NewItem } from "../src/types";

const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const submit = () => act(async () => click("Mettre au congélo"));

function setup(result: () => Promise<boolean> = async () => true, error: string | null = null) {
  const onSubmit = mock((_item: NewItem) => result());
  const onClose = mock(() => {});
  render(<AddForm onSubmit={onSubmit} onClose={onClose} error={error} />);
  return { onSubmit, onClose };
}

const type = (value: string) => fireEvent.change(field("Nom"), { target: { value } });

test("starts at quantity 1 and today, never below 1", () => {
  setup();
  expect(field("Date de congélation").value).toBe(todayLocal());
  click("Moins");
  expect(screen.getByTestId("quantity").textContent).toBe("1");
});

test("submits the trimmed name, quantity and date, then closes", async () => {
  const { onSubmit, onClose } = setup();
  type("  Lasagne ");
  click("Plus");
  fireEvent.change(field("Date de congélation"), { target: { value: "2026-12-01" } });
  await submit();
  expect(onSubmit.mock.calls[0][0]).toMatchObject({ name: "Lasagne", quantity: 2, frozenOn: "2026-12-01" });
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("ignores a blank name", async () => {
  const { onSubmit } = setup();
  type("   ");
  await submit();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("a double submit adds one batch", async () => {
  const { onSubmit } = setup(() => new Promise<boolean>(() => {}));
  type("Lasagne");
  const form = field("Nom").closest("form")!;
  await act(async () => {
    fireEvent.submit(form);
    fireEvent.submit(form);
  });
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("stays open with the input and error when saving fails", async () => {
  const { onClose } = setup(async () => false, "Le changement n'a pas été enregistré.");
  type("Lasagne");
  await submit();
  expect(onClose).not.toHaveBeenCalled();
  expect(field("Nom").value).toBe("Lasagne");
  expect(screen.getByRole("alert").textContent).toBe("Le changement n'a pas été enregistré.");
});

test("cannot be cancelled while saving", async () => {
  setup(() => new Promise<boolean>(() => {}));
  type("Lasagne");
  await submit();
  expect((screen.getByRole("button", { name: "Annuler" }) as HTMLButtonElement).disabled).toBe(true);
});

test("a retry reuses the request id until something changes", async () => {
  const { onSubmit } = setup(async () => false);
  type("Lasagne");
  await submit();
  await submit();
  click("Plus");
  await submit();
  const ids = onSubmit.mock.calls.map(([item]) => item.requestId);
  expect(ids[0]).toBeTruthy();
  expect(ids[1]).toBe(ids[0]);
  expect(ids[2]).not.toBe(ids[0]);
});
