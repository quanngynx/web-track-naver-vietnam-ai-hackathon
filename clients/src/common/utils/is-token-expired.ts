/**
 * Checks if the given JWT token has expired.
 *
 * @param {string} token The JWT token to check.
 * @returns {boolean} True if the token has expired, false otherwise.
 */
export const isTokenExpired = (token: string) => {
  if (!token) return true;

  try {
    const base64Payload = token.split(".")[1];
    if (!base64Payload) return true;
    const payload = JSON.parse(atob(base64Payload));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch {
    return true;
  }
};