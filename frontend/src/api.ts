import type { Item, NewItem } from "./types";

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API error ${status}`);
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new ApiError(response.status);
    return (response.status === 204 ? undefined : await response.json()) as T;
  } catch (error) {
    throw error instanceof ApiError ? error : new ApiError(0);
  }
}

export const api = {
  list: () => request<Item[]>("GET", "/api/items"),
  add: (item: NewItem) => request<Item>("POST", "/api/items", item),
  adjust: (id: number, delta: 1 | -1) => request<Item>("POST", `/api/items/${id}/adjust`, { delta }),
  remove: (id: number) => request<void>("DELETE", `/api/items/${id}`),
};
