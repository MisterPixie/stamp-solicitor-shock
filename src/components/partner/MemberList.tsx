export type MemberListItem = {
  membershipId: string;
  email: string | null;
  name: string | null;
  role: "owner" | "member" | string;
};

export function MemberList({ members }: { members: MemberListItem[] }) {
  if (!members.length) {
    return <p className="muted">No members yet.</p>;
  }

  return (
    <ul className="member-list">
      {members.map((m) => (
        <li key={m.membershipId} className="member-row">
          <div className="member-main">
            <strong className="member-email">
              {m.name || m.email || "Unknown"}
            </strong>
            {m.name && m.email ? (
              <span className="muted member-name">{m.email}</span>
            ) : null}
          </div>
          <span
            className={
              m.role === "owner"
                ? "status-pill status-approved"
                : "status-pill status-declined"
            }
          >
            {m.role}
          </span>
        </li>
      ))}
    </ul>
  );
}
