import type { Metadata } from "next";
import Link from "next/link";
import { Passed } from "@/components/setup/Passed";
import { Ring } from "@/components/setup/Ring";
import { reachStep } from "@/lib/session";
import { SAMPLE_BANK } from "@/lib/setup";

export const metadata: Metadata = { title: "Your agreement" };

const PROBLEMS: Record<string, string> = {
  cancelled: "You left before signing, so nothing is signed yet. You can try again.",
  failed: "The signature didn't go through, so nothing is signed yet. Try again in a few minutes.",
};

interface Props {
  searchParams: Promise<{ signing?: string | string[] }>;
}

export default async function AgreementPage({ searchParams }: Props) {
  const { person, done } = await reachStep(2);
  const { signing } = await searchParams;
  const problem =
    typeof signing === "string" && Object.hasOwn(PROBLEMS, signing) ? PROBLEMS[signing] : null;

  return (
    <main className="setup-main">
      <div>
        {!problem && <Passed>₹1 has reached your account ending {person.bankEnding}.</Passed>}
        <h1>Last, your agreement.</h1>
        <p>These are the main points. You sign the full agreement with Aadhaar.</p>
        <dl className="terms">
          <div>
            <dt>90% to you</dt>
            <dd>In your bank two mornings after you earn it, from YouTube's daily estimate.</dd>
          </div>
          <div>
            <dt>5% held for you</dt>
            <dd>Returned to your bank after Google pays for the month.</dd>
          </div>
          <div>
            <dt>5% service fee</dt>
            <dd>Shown on every deposit, with an invoice each month.</dd>
          </div>
          <div>
            <dt>Payouts can pause</dt>
            <dd>If you ask to leave, get a strike, or your earnings drop sharply.</dd>
          </div>
          <div>
            <dt>Paid into</dt>
            <dd>
              {SAMPLE_BANK}, account ending {person.bankEnding}.{" "}
              <Link href="/setup/bank">Change account</Link>
            </dd>
          </div>
        </dl>
        {problem && (
          <p className="setup-problem" role="alert">
            {problem}
          </p>
        )}
        <Link className="button" href="/setup/agreement/sign">
          Sign with Aadhaar
        </Link>
      </div>
      <Ring done={done} current={2} />
    </main>
  );
}
