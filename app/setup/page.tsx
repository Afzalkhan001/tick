import { redirect } from "next/navigation";
import { getInvitee, readSteps } from "@/lib/session";
import { pathAfter } from "@/lib/setup";

export default async function SetupPage() {
  await getInvitee();
  redirect(pathAfter(await readSteps()));
}
