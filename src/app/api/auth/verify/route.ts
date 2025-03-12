import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { ErrorProps } from "next/error";
import { ErrorInfo } from "react";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing token" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1]; // Extract JWT token
    const secret = process.env.JWT_SECRET; // Only stored on the server

    if (!secret) {
      throw new Error("JWT secret is not set");
    }

    // Securely verify the JWT
    const decoded = jwt.verify(token, secret) as {
      user_id: string;
      table: string;
      exp: number;
    };

    if (!decoded || !decoded.user_id || !decoded.table) {
      return NextResponse.json(
        { error: "Invalid token structure" },
        { status: 400 },
      );
    }

    return NextResponse.json({ valid: true, user: decoded });
  } catch (err: any) {
    console.error("JWT Verification Failed:", err.message);
    return NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 401 },
    );
  }
}
