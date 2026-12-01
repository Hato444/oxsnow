import ServicesExperience from "./ServicesExperience";
import "./services.css";

export const metadata = {
  title: "Services",
  description: "Commercial production, broadcasting and licensing, educational packages and studio services from Oxsnow Studio.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return <ServicesExperience />;
}
