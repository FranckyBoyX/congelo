// Development server: hot-reloading front end, with /api forwarded to Flask.
import index from "./index.html";

const server = Bun.serve({
  port: 3000,
  development: true,
  routes: {
    "/api/*": (request) => {
      const url = new URL(request.url);
      return fetch(new Request(`http://127.0.0.1:5000${url.pathname}${url.search}`, request));
    },
    "/": index,
  },
});

console.log(`Congélo dev server on ${server.url}`);
