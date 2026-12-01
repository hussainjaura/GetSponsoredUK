import { useEffect, useState } from "react";
import { getHealth } from "./api/client.js";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    getHealth()
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <main className="container">
      <h1>GetSponsoredUK</h1>
      <p>Find out in seconds if a UK job can sponsor your Skilled Worker visa.</p>
      <p className="status">Backend status: {status}</p>
    </main>
  );
}
