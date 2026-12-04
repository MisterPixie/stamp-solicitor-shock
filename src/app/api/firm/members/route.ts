import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getFirmForUser, inviteFirmMember } from "@/lib/billing";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const membership = await getFirmForUser(session.user.id);
  if (!membership || membership.membershipRole !== "owner") {
    return NextResponse.json(
      { error: "Only firm owners can invite members." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const result = await inviteFirmMember({
    firmId: membership.firm.id,
    firmName: membership.firm.name,
    seatLimit: membership.firm.seatLimit,
    email: body.email ?? "",
    invitedByEmail: session.user.email,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    member: {
      membershipId: result.member.membershipId,
      email: result.member.email,
      name: result.member.name,
      role: result.member.role,
      createdAt: result.member.createdAt.toISOString(),
    },
    createdUser: result.createdUser,
  });
}
