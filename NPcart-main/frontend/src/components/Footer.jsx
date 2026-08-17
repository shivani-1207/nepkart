import { Link } from "react-router-dom";

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "Shops", to: "/" },
  { label: "Products", to: "/" },
  { label: "Orders", to: "/orders" },
  { label: "Wishlist", to: "/wishlist" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-100" aria-label="Site footer">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:justify-between lg:px-8">
        <div className="max-w-md">
          <h2 className="text-xl font-semibold text-white">NepKart</h2>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            Connecting local shops with nearby customers.
          </p>
          <p className="mt-2 text-sm text-slate-200">📍 Siddhartha Nagar, Uttar Pradesh</p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <nav aria-label="Quick links">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="transition hover:text-slate-50">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
              Customer Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="mailto:awdheshmishra310@gmail.com" className="transition hover:text-slate-50">
                  awdheshmishra310@gmail.com
                </a>
              </li>
              <li>
                <a href="mailto:km5743557@gmail.com" className="transition hover:text-slate-50">
                  km5743557@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:+916388573740" className="transition hover:text-slate-50">
                  +91-6388573740
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
              Developer
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="text-slate-100">Awdhesh Mishra</li>
              <li className="text-slate-200">Full Stack MERN Developer</li>
              <li>
                <a
                  href="https://github.com/Awdheshmishra/NPcart"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-slate-50"
                  aria-label="GitHub profile"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-slate-50"
                  aria-label="LinkedIn profile"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 NepKart</p>
          <p>Built with ❤️ using React, Node.js, Express & MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
