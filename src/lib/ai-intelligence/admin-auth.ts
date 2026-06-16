import { redirect } from "next/navigation";

export function isAdminEnabled() {
  return Boolean(process.env.ADMIN_TOKEN);
}

export function assertAdminToken(token: string | string[] | undefined) {
  const expectedToken = process.env.ADMIN_TOKEN;

  if (!expectedToken) {
    return;
  }

  const providedToken = Array.isArray(token) ? token[0] : token;
  if (providedToken !== expectedToken) {
    redirect("/");
  }
}

export function assertAdminFormToken(formData: FormData) {
  const expectedToken = process.env.ADMIN_TOKEN;

  if (!expectedToken) {
    return;
  }

  if (String(formData.get("adminToken") || "") !== expectedToken) {
    throw new Error("Unauthorized");
  }
}
