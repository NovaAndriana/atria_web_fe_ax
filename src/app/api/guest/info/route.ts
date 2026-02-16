import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const guestToken = cookieStore.get("guest_session_token")?.value;

  if (!guestToken) {
    return NextResponse.json(
      { success: false, message: "Guest session not found." },
      { status: 401 }
    );
  }

  try {
    const backendUrl = `${process.env
      .NEXT_PUBLIC_ATRIA_BACKEND_URL!}/user/guest/info`;

    const backendResponse = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: `guest_session_token=${guestToken}`,
      },
    });

    const data = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(data, { status: backendResponse.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error in /api/guest/info proxy:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
