import { NavLink } from "react-router-dom";

export default function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Main">
      <NavLink to="/" end>
        Search a company
      </NavLink>
      <NavLink to="/check-job-ad">Check a job ad</NavLink>
      <NavLink to="/about">About &amp; FAQ</NavLink>
    </nav>
  );
}
