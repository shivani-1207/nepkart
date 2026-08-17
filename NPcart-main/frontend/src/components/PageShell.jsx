import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

export default function PageShell({ title, subtitle, actions, children }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-4 sm:py-6">
        {(title || actions) && (
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold leading-tight text-slate-950 md:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-600">{subtitle}</p>}
            </div>
            {actions}
          </div>
        )}
        {children}
      </main>
      <Footer />
    </>
  );
}
