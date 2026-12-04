import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { exportBuyerData } from "@/lib/gdpr";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const archive = await exportBuyerData({
      userId: session.user.id,
      email: session.user.email,
    });

    return new NextResponse(new Uint8Array(archive.zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${archive.fileName}"`,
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
