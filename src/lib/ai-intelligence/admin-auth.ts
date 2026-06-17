import crypto from "node:crypto";

export const ADMIN_COOKIE_NAME = "aibriefhq_admin";

export function isAdminEnabled() {
  return Boolean(process.env.ADMIN_TOKEN);
}

export function createAdminSessionValue(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function isAdminSessionValid(cookieValue: string | undefined, expectedToken = process.env.ADMIN_TOKEN) {
  if (!expectedToken) {
    return true;
  }

  if (!cookieValue) {
    return false;
  }

  return cookieValue === createAdminSessionValue(expectedToken);
}

export function isAdminTokenValid(token: string | undefined, expectedToken = process.env.ADMIN_TOKEN) {
  if (!expectedToken) {
    return true;
  }

  return token === expectedToken;
}
