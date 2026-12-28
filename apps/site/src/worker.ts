type Site = { ASSETS: { fetch(request: Request): Promise<Response> } };

/**
 * Runs only when a file is missing. For about a minute after a deploy, a new page can ask a server
 * that still has the old files, and `public/_headers` would let the browser keep that 404 for a year.
 */
export default {
  async fetch(request: Request, site: Site): Promise<Response> {
    const missing = await site.ASSETS.fetch(request);

    const answer = new Response(missing.body, missing);
    answer.headers.set("Cache-Control", "no-store");
    return answer;
  },
};
