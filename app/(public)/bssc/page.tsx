import { redirect } from "next/navigation";

// Old public base: next.config.ts already redirects /bssc/*, this covers /bssc itself.
export default function Page() {
  redirect("/home");
}
