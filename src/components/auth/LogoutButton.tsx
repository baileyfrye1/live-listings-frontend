import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/contexts/AuthContext";
import { handleLogout } from "@/fn/auth";

const LogoutButton = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser, setIsLoggedIn } = useAuth();

  const logoutMutation = useMutation({
    mutationFn: useServerFn(handleLogout),
    onSuccess: async () => {
      setUser(null);
      setIsLoggedIn(false);

      queryClient.removeQueries({ queryKey: ["currentUser"] });

      await router.invalidate();
    },
  });

  return (
    <button
      type="button"
      onClick={() => logoutMutation.mutate({})}
      className="cursor-pointer"
    >
      Log Out
    </button>
  );
};

export default LogoutButton;
