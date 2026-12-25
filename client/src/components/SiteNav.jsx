import { NavLink } from "react-router-dom";

export default function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Main">
      <NavLink to="/" end>
        Search
      </NavLink>
      <NavLink to="/check-job-ad">Check a job ad</NavLink>
      <NavLink to="/browse">Browse</NavLink>
      <NavLink to="/about">About</NavLink>
    </nav>
  );
}
