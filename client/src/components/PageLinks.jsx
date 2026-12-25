import { Link } from "react-router-dom";
import { browseLink } from "../utils/browseLink.js";

// the links sit at the bottom of a long list, so the next page has to start from the top again:
function scrollToTop() {
  window.scrollTo(0, 0);
}

export default function PageLinks({ town, word, page, totalPages }) {
  if (totalPages < 2) return null;

  return (
    <nav className="page-links" aria-label="Pages of sponsors">
      {page > 1 && (
        <Link to={browseLink({ town, word, page: page - 1 })} onClick={scrollToTop}>
          ← Previous
        </Link>
      )}
      <span>
        Page {page} of {totalPages.toLocaleString("en-GB")}
      </span>
      {page < totalPages && (
        <Link to={browseLink({ town, word, page: page + 1 })} onClick={scrollToTop}>
          Next →
        </Link>
      )}
    </nav>
  );
}
