import { Link } from "@tanstack/react-router";
import { useAuth } from "@/contexts/AuthContext";
import { links } from "@/utils/links";
import Notifications from "./Notifications";
import ProfileDropdown from "./ProfileDropdown";

const Navbar = () => {
  const { isLoggedIn, user } = useAuth();

  return (
    <nav className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 py-4 lg:px-10">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-3xl tracking-tight font-serif">
            Estately
          </Link>
          <div className="hidden items-center gap-4 text-xs uppercase tracking-[0.2em] text-neutral-500 md:flex">
            {links
              .filter(
                (link) =>
                  (!link.requiresAuth || isLoggedIn) &&
                  (!link.roles || link.roles?.includes(user?.role ?? "user")),
              )
              .map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="hover:text-neutral-700"
                >
                  {link.title}
                </Link>
              ))}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Notifications />
          <ProfileDropdown />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
