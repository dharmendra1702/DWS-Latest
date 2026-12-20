import { cookies } from "next/headers";
import { verifyToken } from "./session";

export { authConfigured, createToken, verifyToken } from "./session";

export async function getAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('dws_admin')?.value;
    if (!token) return null;
    return await verifyToken(token);
  } catch (err) {
    console.error('Session error:', err);
    return null;
  }
}