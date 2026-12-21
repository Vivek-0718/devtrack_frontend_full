export async function onRequest({ request }) {
  const url = new URL(request.url);
  url.hostname = "devtrack-9z0t.onrender.com";
  url.protocol = "https:";
  url.port = "";
  return fetch(new Request(url, request));
}
