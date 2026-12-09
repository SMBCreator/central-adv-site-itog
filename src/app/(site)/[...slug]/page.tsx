import { notFound } from "next/navigation";

// Unmatched URLs render the site-styled not-found page inside the site layout,
// because the app has several root layouts (site and Payload admin).
export default function UnmatchedRoute() {
  notFound();
}
