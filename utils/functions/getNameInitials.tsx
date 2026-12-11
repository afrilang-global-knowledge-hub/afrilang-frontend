export function getNameInitials(fullName: string | undefined): string {
  const fullnameArray = fullName?.trim().split(/\s+/).filter(Boolean);

  if (!fullnameArray || fullnameArray.length === 0) return "";

  const firstInitial = fullnameArray[0]?.[0] ?? "";
  const secondInitial = fullnameArray[1]?.[0] ?? "";

  if (fullnameArray.length >= 2) {
    return `${firstInitial}${secondInitial}`.toUpperCase();
  }

  return firstInitial.toUpperCase();
}

export function getUserNameInitials(
  firstName: string | undefined,
  lastName: string | undefined,
): string {
  return getNameInitials(`${firstName ?? ""} ${lastName ?? ""}`);
}
