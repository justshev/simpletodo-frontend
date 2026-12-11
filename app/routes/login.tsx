import { AuthForm } from "../auth-form";
import { authenticate } from "../auth.server";
import { privateHeaders } from "../api.server";
import type { Route } from "./+types/login";

export const meta = () => [{ title: "Masuk · Simple Todo" }];
export const headers = () => privateHeaders;
export const action = ({ request }: Route.ActionArgs) => authenticate(request, "login");

export default function Login({ actionData }: Route.ComponentProps) {
  return <AuthForm result={actionData} />;
}
