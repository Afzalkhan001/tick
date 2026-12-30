import type { Metadata } from "next";
import { returnFromSigning } from "@/app/setup/actions";
import { reachStep } from "@/lib/session";

export const metadata: Metadata = { title: "Sign with Aadhaar" };

/** Holds the place of the e-sign provider's own page. */
export default async function SignPage() {
  await reachStep(2);
  return (
    <main className="signing">
      <h1>The e-sign provider's page opens here.</h1>
      <p>
        You enter your Aadhaar number and the OTP on that page, so Tick never handles either one. The
        provider then sends you back with the result.
      </p>
      <form className="sample" action={returnFromSigning}>
        <p>Sample data. Come back as:</p>
        <div>
          <button name="result" value="signed">
            Signed
          </button>
          <button name="result" value="cancelled">
            Cancelled
          </button>
          <button name="result" value="failed">
            Signature failed
          </button>
        </div>
      </form>
    </main>
  );
}
