import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod/v4";

const guestRequestSchema = z.object({
  device_id: z
    .string()
    .refine((value) => /^DEVICE_[A-Za-z0-9_-]{21}$/.test(value), {
      message:
        "Device ID must start with 'DEVICE_' followed by a 21-character Nano ID (alphanumeric with _-)",
    }),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = guestRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid device ID format." },
        { status: 400 }
      );
    }
    const { device_id } = validation.data;

    const cookieStore = await cookies();
    const guestToken = cookieStore.get("guest_session_token")?.value;
    const ipAddress = (request.headers.get("x-forwarded-for") ?? "127.0.0.1")
      .split(",")[0]
      .trim();
    const userAgent = request.headers.get("user-agent") || "";

    const backendUrl = `${process.env
      .NEXT_PUBLIC_ATRIA_BACKEND_URL!}/auth/guest-session`;

    const backendHeaders = new Headers({
      "Content-Type": "application/json",
      "User-Agent": userAgent,
      "X-Forwarded-For": ipAddress,
    });
    if (guestToken) {
      backendHeaders.append("Cookie", `guest_session_token=${guestToken}`);
    }

    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: backendHeaders,
      body: JSON.stringify({ deviceId: device_id }),
    });

    const responseData = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(responseData, {
        status: backendResponse.status,
      });
    }

    const newCookie = backendResponse.headers.get("Set-Cookie");

    const response = NextResponse.json(responseData, {
      status: backendResponse.status,
    });

    if (newCookie) {
      response.headers.set("Set-Cookie", newCookie);
    }

    return response;
  } catch (error) {
    console.error("Error in /api/guest proxy:", error);
    return NextResponse.json(
      { success: false, message: "An internal server error occurred." },
      { status: 500 }
    );
  }
}
