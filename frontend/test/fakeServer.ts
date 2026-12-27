// A stand-in for the network: each request waits until the test answers it.
export type Call = {
  method: string;
  url: string;
  body: unknown;
  reply: (status: number, data?: unknown) => void;
  fail: () => void;
};

export function fakeServer() {
  const calls: Call[] = [];
  globalThis.fetch = ((url: string, init: RequestInit = {}) =>
    new Promise<Response>((resolve, reject) => {
      calls.push({
        method: init.method ?? "GET",
        url,
        body: init.body ? JSON.parse(init.body as string) : undefined,
        reply: (status, data) =>
          resolve(new Response(status === 204 ? null : JSON.stringify(data ?? {}), { status })),
        fail: () => reject(new TypeError("network down")),
      });
    })) as typeof fetch;
  return calls;
}
