import { redirect } from "next/navigation";

/** Old address of the 52-week list (Q11): it is the list view now. */
export default function RoadRedirect() {
  redirect("/ielts/plan/week");
}
