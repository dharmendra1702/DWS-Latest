import { SignJWT, jwtVerify } from "jose";

const raw = process.env.JWT_SECRET || "";
const key = new TextEncoder().encode(raw);
export const authConfigured = raw.length >= 16;

export async function createToken() {
  if (!authConfigured) throw new Error("Admin session signing is not configured");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(key);
}

// Shared by middleware and API handlers. No default signing key, even in development.
export async function verifyToken(token) {
  if (!authConfigured || !token) return null;
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      requiredClaims: ["exp", "iat"],
      maxTokenAge: "12h",
    });
    return payload.role === "admin" ? payload : null;
  } catch {
    return null;
  }
}
