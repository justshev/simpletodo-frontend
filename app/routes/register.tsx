import { AuthForm } from "../auth-form";
import { authenticate } from "../auth.server";
import { privateHeaders } from "../api.server";
import type { Route } from "./+types/register";

export const meta = () => [{ title: "Daftar · Simple Todo" }];
export const headers = () => privateHeaders;
export const action = ({ request }: Route.ActionArgs) => authenticate(request, "register");

export default function Register({ actionData }: Route.ComponentProps) {
  return <AuthForm register result={actionData} />;
}
