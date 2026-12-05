import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import JobAdChecker from "./pages/JobAdChecker.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check-job-ad" element={<JobAdChecker />} />
      </Routes>
    </BrowserRouter>
  );
}
