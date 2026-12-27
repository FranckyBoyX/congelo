import { beforeEach, expect, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useItems } from "../src/useItems";
import { type Call, fakeServer } from "./fakeServer";

const pain = (quantity: number) => ({ id: 1, name: "Pain", quantity, frozenOn: "2026-12-02" });
let calls: Call[];

beforeEach(() => {
  calls = fakeServer();
});

async function answer(index: number, status: number, data?: unknown) {
  await waitFor(() => expect(calls.length).toBeGreaterThan(index));
  await act(async () => calls[index].reply(status, data));
}

async function loaded(quantity: number) {
  const hook = renderHook(() => useItems());
  await answer(0, 200, [pain(quantity)]);
  await waitFor(() => expect(hook.result.current.loaded).toBe(true));
  return hook;
}

test("quick taps are sent one at a time", async () => {
  const { result } = await loaded(1);
  act(() => {
    result.current.adjust(1, 1);
    result.current.adjust(1, 1);
  });
  await waitFor(() => expect(calls.length).toBe(2));
  await Bun.sleep(20);
  expect(calls.length).toBe(2);
  await answer(1, 200, pain(2));
  await answer(2, 200, pain(3));
  expect(result.current.items[0].quantity).toBe(3);
});

test("failed change keeps the old quantity", async () => {
  const { result } = await loaded(1);
  act(() => {
    result.current.adjust(1, 1);
  });
  await waitFor(() => expect(calls.length).toBe(2));
  await act(async () => calls[1].fail());
  expect(result.current.items[0].quantity).toBe(1);
  expect(result.current.error).toBe("Le changement n'a pas été enregistré.");
});

test("deleted elsewhere", async () => {
  const { result } = await loaded(1);
  act(() => {
    result.current.adjust(1, -1);
  });
  await answer(1, 404);
  await answer(2, 200, []);
  expect(result.current.items).toEqual([]);
  expect(result.current.error).toBe("Cet aliment n'existe plus.");
});

test("restocked before delete", async () => {
  const { result } = await loaded(0);
  act(() => {
    result.current.remove(1);
  });
  await answer(1, 409);
  await answer(2, 200, [pain(2)]);
  expect(result.current.items).toEqual([pain(2)]);
  expect(result.current.error).toBe("Il en reste. Rien n'a été supprimé.");
});

test("reloads on return", async () => {
  await loaded(1);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await waitFor(() => expect(calls.length).toBe(2));
  expect(calls[1]).toMatchObject({ method: "GET", url: "/api/items" });
});

test("a lost reply reloads the true quantity and keeps the message", async () => {
  const { result } = await loaded(1);
  act(() => {
    result.current.adjust(1, 1);
  });
  await waitFor(() => expect(calls.length).toBe(2));
  await act(async () => calls[1].fail());
  await answer(2, 200, [pain(2)]);
  expect(result.current.items[0].quantity).toBe(2);
  expect(result.current.error).toBe("Le changement n'a pas été enregistré.");
});

test("adding after a failed first load fetches the whole list", async () => {
  const { result } = renderHook(() => useItems());
  await waitFor(() => expect(calls.length).toBe(1));
  await act(async () => calls[0].fail());
  act(() => {
    result.current.add({ name: "Riz", quantity: 1, frozenOn: "2026-12-27" });
  });
  const riz = { id: 2, name: "Riz", quantity: 1, frozenOn: "2026-12-27" };
  await answer(1, 201, riz);
  await answer(2, 200, [pain(1), riz]);
  expect(result.current.items).toEqual([pain(1), riz]);
  expect(result.current.loaded).toBe(true);
  expect(result.current.error).toBeNull();
});
