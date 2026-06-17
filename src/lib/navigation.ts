export function isNavItemActive(href: string, pathname: string) {
  if (href.includes("#")) {
    return false;
  }

  const baseHref = href.split("#")[0] || "/";

  if (baseHref === "/") {
    return pathname === "/";
  }

  return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
}
