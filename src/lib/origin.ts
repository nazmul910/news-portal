export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const source = new URL(origin);
    // Next can reconstruct req.url with localhost when it receives a loopback request.
    if (process.env.NODE_ENV === "production" && process.env.APP_URL) {
      return source.origin === new URL(process.env.APP_URL).origin;
    }
    return (
      ["http:", "https:"].includes(source.protocol) &&
      source.host === request.headers.get("host")
    );
  } catch {
    return false;
  }
}
