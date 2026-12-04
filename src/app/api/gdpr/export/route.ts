import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exportBuyerData } from "@/lib/gdpr";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const payload = await exportBuyerData({
      userId: session.user.id,
      email: session.user.email,
    });

    const body = JSON.stringify(payload, null, 2);
    const stamp = payload.exportedAt.slice(0, 10);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="stamp-solicitor-shock-data-${stamp}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[gdpr/export]", err);
    return NextResponse.json(
      { error: "Could not build your data export." },
      { status: 500 },
    );
  }
}
