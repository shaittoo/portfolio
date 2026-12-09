import { redirect } from "next/navigation";

// Everything that lived here is back on the homepage. Old /about links land on that section.
export default function AboutPage() {
  redirect("/#about");
}
