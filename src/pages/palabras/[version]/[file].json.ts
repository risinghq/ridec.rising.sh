import type { APIRoute, GetStaticPaths } from "astro";
import { version, wordFiles } from "../../../search/table";

/** Where each word is said. The search loads only the files it needs. */
export const getStaticPaths: GetStaticPaths = () =>
  [...wordFiles].map(([file, words]) => ({ params: { version, file }, props: { words } }));

export const GET: APIRoute = ({ props }) => Response.json(props.words);
