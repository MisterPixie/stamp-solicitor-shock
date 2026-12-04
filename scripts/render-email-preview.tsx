import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { renderEmail } from "../src/lib/email/render";
import { MagicLinkEmail } from "../src/lib/email/templates/magic-link";

async function main() {
  const out =
    process.argv[2] ||
    join(process.cwd(), "tmp", "cash-before-keys-email.html");
  mkdirSync(dirname(out), { recursive: true });

  const { html, text } = await renderEmail(
    MagicLinkEmail({
      url: "https://cashbeforekeys.co.uk/api/auth/callback/resend?token=preview",
      host: "cashbeforekeys.co.uk",
      expiresInMinutes: 15,
    }),
  );

  writeFileSync(out, html, "utf8");
  writeFileSync(out.replace(/\.html$/, ".txt"), text, "utf8");
  console.log("wrote", out);
  console.log("brand", html.includes("Cash Before Keys"));
  console.log("lime", html.includes("#b8f000"));
  console.log("teal", html.includes("#0f6e68") || html.includes("#0a524e"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
