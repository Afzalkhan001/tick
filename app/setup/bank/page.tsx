import type { Metadata } from "next";
import { checkBank } from "@/app/setup/actions";
import { CheckForm } from "@/components/setup/CheckForm";
import { Passed } from "@/components/setup/Passed";
import { Ring } from "@/components/setup/Ring";
import { reachStep } from "@/lib/session";
import { SAMPLE_IFSC } from "@/lib/setup";

export const metadata: Metadata = { title: "Your bank account" };

const sample = (account: string) => ({ account, again: account, ifsc: SAMPLE_IFSC });

export default async function BankPage() {
  const { person, done } = await reachStep(1);
  return (
    <main className="setup-main">
      <div>
        <Passed>Your PAN is checked.</Passed>
        <h1>Next, your bank.</h1>
        <p>
          We send ₹1 to this account to make sure it's yours. It has to be in the name {person.name}
          .
        </p>
        <CheckForm
          action={checkBank}
          fields={[
            {
              name: "account",
              label: "Account number",
              hint: "9 to 18 digits",
              digits: true,
              maxLength: 24,
            },
            {
              name: "again",
              label: "Account number again",
              hint: "So a typing mistake doesn't send your money elsewhere",
              digits: true,
              maxLength: 24,
            },
            {
              name: "ifsc",
              label: "IFSC",
              hint: "11 characters, in your bank app or on a cheque",
              maxLength: 14,
            },
          ]}
          submit="Send ₹1"
          working="Sending ₹1"
          samples={{
            "Kaveri's account": sample("000000004417"),
            "Someone else's account": sample("000000000002"),
            "An account that sends ₹1 back": sample("000000000001"),
          }}
        />
      </div>
      <Ring done={done} current={1} />
    </main>
  );
}
