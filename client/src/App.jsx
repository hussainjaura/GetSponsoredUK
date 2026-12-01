import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <main style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h1>GetSponsoredUK</h1>
      <p>Find out in seconds if a UK job can sponsor your Skilled Worker visa.</p>
      <p>Backend status: {status}</p>
    </main>
  );
}
