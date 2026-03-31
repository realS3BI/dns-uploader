import { useAuthActions } from "@convex-dev/auth/react";

export const LoginPage = () => {
  const { signIn } = useAuthActions();

  return (
    <div className="center login-card">
      <h1>dns-manager</h1>
      <p>Sign in to manage DNS projects.</p>
      <div className="actions">
        <button type="button" onClick={() => void signIn("github")}>Sign in with GitHub</button>
        <button type="button" onClick={() => void signIn("google")}>Sign in with Google</button>
      </div>
    </div>
  );
};
