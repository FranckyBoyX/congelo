import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { afterEach } from "bun:test";

// Tests run in UTC by default, which would hide local-versus-UTC date bugs.
process.env.TZ = "America/Toronto";

GlobalRegistrator.register({ url: "http://localhost/" });

// Testing Library reads `document` when imported, so import it after registering.
const { cleanup } = await import("@testing-library/react");
afterEach(cleanup);
