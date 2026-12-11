import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle.js";

export default function NotFound() {
  usePageTitle("Page not found");

  return (
    <main id="main" tabIndex={-1} className="container">
      <h1>Page not found</h1>
      <p>We couldn’t find that page. It may have moved, or the link might have a typo.</p>
      <ul>
        <li>
          <Link to="/">Search a company</Link> on the sponsor register
        </li>
        <li>
          <Link to="/check-job-ad">Check a job ad</Link> to see if the role could sponsor you
        </li>
      </ul>
    </main>
  );
}
