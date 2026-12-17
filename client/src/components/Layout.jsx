import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navigation = [
  { label: "Home", to: "/" },
  { label: "About Village", to: "/about-village" },
  { label: "Chavali River", to: "/chavali-river" },
  { label: "Temple", to: "/temple" },
  { label: "Village School", to: "/village-school" },
  { label: "E-Mitra", to: "/e-mitra" },
  { label: "All Shops", to: "/all-shops" },
  { label: "Kisan Sahayata Kendra", to: "/kisan-sahayata-kendra" },
  { label: "Village Community", to: "/village-community" },
  { label: "Contact Us", to: "/contact" },
];

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-village-700 text-xl text-white">खि</span>
            <span>
              <span className="block font-bold text-village-900">Apna Khijarpur</span>
              <span className="block text-xs text-slate-500">अपना खिजरपुर</span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-village-900 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    isActive ? "bg-village-100 text-village-900" : "text-slate-600 hover:bg-village-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {open && (
          <nav className="border-t bg-white px-4 py-3 lg:hidden" aria-label="Mobile navigation">
            <div className="grid gap-1">
              {navigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-3 font-semibold ${
                      isActive ? "bg-village-100 text-village-900" : "text-slate-700"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="mt-16 bg-village-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <h2 className="text-xl font-bold">Apna Khijarpur</h2>
            <p className="mt-2 text-sm text-village-100">Khijarpur, Jhalawar (झालावाड़), Rajasthan – PIN 326036</p>
          </div>
          <div>
            <h2 className="font-semibold">Farmer safety</h2>
            <p className="mt-2 text-sm text-village-100">
              Photograph diagnosis is not always accurate. Consult a qualified agriculture officer or KVK expert before chemical use.
            </p>
          </div>
          <div>
            <h2 className="font-semibold">Admin</h2>
            <Link to="/admin" className="mt-2 inline-block text-sm text-village-100 underline">
              Admin dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
