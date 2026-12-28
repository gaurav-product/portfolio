import { SolarSystem } from "~/components/solar/SolarSystem";
import { STOPS } from "~/content/stops";
import { seo } from "~/lib/meta";
import "~/solar.css";

export const meta = () => seo("Playground", `Every project is a world. ${STOPS[0].text}`, "/playground");

export default function Playground() {
  return <SolarSystem />;
}
