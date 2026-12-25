import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import JobAdChecker from "./pages/JobAdChecker.jsx";
import Browse from "./pages/Browse.jsx";
import About from "./pages/About.jsx";
import NotFound from "./pages/NotFound.jsx";
import SiteNav from "./components/SiteNav.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteNav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check-job-ad" element={<JobAdChecker />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
