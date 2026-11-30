import type { Metadata } from "next";

import { NotFoundView } from "@/components/layout/NotFoundView";

export const metadata: Metadata = {
  title: "Η σελίδα δεν βρέθηκε",
  robots: { index: false },
};

export default function NotFound() {
  return <NotFoundView />;
}
