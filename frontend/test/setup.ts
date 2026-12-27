import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { afterEach } from "bun:test";

GlobalRegistrator.register({ url: "http://localhost/" });

// Testing Library reads `document` when imported, so import it after registering.
const { cleanup } = await import("@testing-library/react");
afterEach(cleanup);
