import { redirect } from "react-router";
import { privateHeaders, readToken } from "../api.server";
import type { Route } from "./+types/home";

export async function loader({ request }: Route.LoaderArgs) {
  return redirect(await readToken(request) ? "/todos" : "/login", { headers: privateHeaders });
}
