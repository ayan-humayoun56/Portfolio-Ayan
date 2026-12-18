import type { Metadata } from "next";
import { ContactPage } from "@/components/contact/ContactPage";

export const metadata: Metadata = {
  title: { absolute: "Contact — Ayan Humayoun" },
  description: "Let's build something useful. Get in touch about AI engineering, backend systems or roles.",
};

export default function ContactRoute() {
  return <ContactPage />;
}
