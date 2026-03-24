import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { handleLogin } from "@/fn/auth";
import type { UserType } from "@/schemas/userSchemas";

const Login = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser, setIsLoggedIn } = useAuth();

  const loginMutation = useMutation({
    mutationFn: useServerFn(handleLogin),
    onSuccess: async (res: Response) => {
      const user = (await res.json()) as UserType;
      setUser(user);
      setIsLoggedIn(true);

      queryClient.setQueryData(["currentUser"], user);

      await router.invalidate();
      router.navigate({ to: "/" });
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);

    loginMutation.mutate({
      data: {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
      },
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      method="post"
      className="bg-accent p-4 rounded-md w-xl"
    >
      <h1 className="font-bold text-xl mb-4">Log in</h1>
      <div className="flex flex-col gap-1">
        <label htmlFor="email">Email</label>
        <input
          type="text"
          id="email"
          name="email"
          className="border border-black rounded-sm py-1 px-2"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          className="border border-black rounded-sm py-1 px-2"
        />
      </div>
      <button
        type="submit"
        className="py-3 w-full cursor-pointer bg-black text-white mt-8 rounded-sm font-bold hover:bg-gray-800 transition-colors"
      >
        Log in
      </button>
    </form>
  );
};

export default Login;
