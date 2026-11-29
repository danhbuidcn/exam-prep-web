import { redirect } from "next/navigation";

/** Old address of the 46-unit map (Q6): the road map is the Roadmap screen now. */
export default function MapRedirect() {
  redirect("/ielts/plan");
}
