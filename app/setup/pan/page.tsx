import type { Metadata } from "next";
import { checkPan } from "@/app/setup/actions";
import { CheckForm } from "@/components/setup/CheckForm";
import { Ring } from "@/components/setup/Ring";
import { reachStep } from "@/lib/session";

export const metadata: Metadata = { title: "Your PAN" };

export default async function PanPage() {
  const { person, done } = await reachStep(0);
  return (
    <main className="setup-main">
      <div>
        <h1>First, your PAN.</h1>
        <p>We check that it's in the name {person.name}.</p>
        <CheckForm
          action={checkPan}
          fields={[
            {
              name: "pan",
              label: "PAN",
              hint: "10 characters, as printed on your card",
              maxLength: 14,
            },
          ]}
          submit="Check PAN"
          working="Checking"
          samples={{
            "Kaveri's PAN": { pan: "DUMMY0826K" },
            "Someone else's PAN": { pan: "DUMMY0000X" },
            "A PAN that doesn't exist": { pan: "DUMMY1111N" },
          }}
        />
      </div>
      <Ring done={done} current={0} />
    </main>
  );
}
