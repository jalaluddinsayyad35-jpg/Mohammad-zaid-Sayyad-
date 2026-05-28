import dynamic from "next/dynamic";

// Dynamically import client component with SSR disabled
// to bypass browser API checks (Web Audio, localStorage, navigator) during build-time SSR.
const NeuralInterface = dynamic(
  () => import("../components/NeuralInterface"),
  { ssr: false }
);

export default function Home() {
  return <NeuralInterface />;
}
