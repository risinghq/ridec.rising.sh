import { receive, type Desk } from "./requests/receive";
import { REQUESTS_PATH } from "./requests/request";

type Site = Desk & { ASSETS: { fetch(request: Request): Promise<Response> } };

/** Runs for the requests of groups, and when a file is missing. */
export default {
  async fetch(request: Request, site: Site): Promise<Response> {
    const isRequest = new URL(request.url).pathname === REQUESTS_PATH;
    if (isRequest && request.method === "POST") return receive(request, site);

    return missingFile(request, site);
  },
};

/**
 * For about a minute after a deploy, a new page can ask a server that still has the old files, and
 * `public/_headers` would let the browser keep that 404 for a year.
 */
async function missingFile(request: Request, site: Site): Promise<Response> {
  const missing = await site.ASSETS.fetch(request);

  const answer = new Response(missing.body, missing);
  answer.headers.set("Cache-Control", "no-store");
  return answer;
}
