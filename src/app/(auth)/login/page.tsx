import AuthForm from "@/components/auth/AuthForm";
import { viewer } from "@/lib/auth";
import { redirect } from "next/navigation";
export default async function LoginPage() {
  if (await viewer()) redirect("/dashboard");
  return <AuthForm />;
}
