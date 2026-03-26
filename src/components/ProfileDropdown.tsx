import { Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import LogoutButton from "./auth/LogoutButton";

const ProfileDropdown = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { isLoggedIn, user } = useAuth();
  const initials = user
    ? `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`
    : "";

  return (
    <div className="relative inline-block">
      <button
        className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-600 shadow-sm transition hover:border-neutral-300 cursor-pointer"
        onClick={() => setIsVisible(!isVisible)}
        type="button"
        aria-label="Profile menu"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-[10px] font-semibold text-blue-700">
          {initials || <User className="h-4 w-4" />}
        </span>
        <span className="hidden text-xs font-semibold text-neutral-700 md:block">
          {user ? user.first_name : "Account"}
        </span>
      </button>
      {isVisible && (
        <div className="absolute right-0 top-12 w-52 rounded-2xl border border-neutral-200 bg-white/95 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl">
          {!isLoggedIn ? (
            <>
              <Link
                to="/auth/login"
                className="block rounded-xl px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50"
                onClick={() => setIsVisible(false)}
              >
                Log In
              </Link>
              <Link
                to="/auth/register"
                className="mt-1 block rounded-xl px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50"
                onClick={() => setIsVisible(false)}
              >
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profile"
                className="block rounded-xl px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50"
                onClick={() => setIsVisible(false)}
              >
                Profile
              </Link>
              <div className="mt-1 rounded-xl px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50">
                <LogoutButton />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
