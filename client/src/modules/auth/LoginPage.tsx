import { useState } from "react";
import { commonStyles } from "../../config/theme";
import { defaultSetting } from "../../config/runtime";
import { useAuth } from "./AuthContext";
import { navigate, ROUTES } from "../../app/Router";

/**
 * LoginPage — STUB
 *
 * The codebase currently has no login flow. AuthContext exposes
 * login()/logout() but nothing calls them. This page exists so the
 * auth module has a complete shape; wire it to api/auth.ts when the
 * server-side login endpoint is ready.
 *
 * TODO:
 *   - call login() from api/auth.ts (POST /login with { code, password })
 *   - store the returned token via setToken() from api/client.ts
 *   - navigate to ROUTES.admin or ROUTES.student based on role
 */
export default function LoginPage() {
  const { login } = useAuth();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      // TODO: replace with real login call
      //   const res = await loginRequest({ code, password });
      //   if (res.startsWith("OK:")) { setToken(...); login(); navigate(...); }
      login();
      navigate(ROUTES.student);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: commonStyles.white,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "40%",
          minWidth: "280px",
          maxWidth: "400px",
          backgroundColor: commonStyles.purple,
          borderRadius: "25px",
          padding: "30px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
        }}
      >
        <div
          style={{
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            backgroundColor: commonStyles.white,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <img
            src={`${defaultSetting.base_bot}bot.svg`}
            alt="TestMe"
            style={{
              width: "90px",
              height: "90px",
              borderRadius: "50%",
              objectFit: "contain",
            }}
          />
        </div>

        <p
          style={{
            color: commonStyles.white,
            textAlign: "center",
            fontSize: commonStyles.button_fontSize,
            fontWeight: commonStyles.button_fontWeight,
            marginBottom: "20px",
          }}
        >
          Sign in to <strong>TestMe</strong>
        </p>

        <input
          type="text"
          placeholder="Code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "15px",
            border: "none",
            marginBottom: "12px",
            fontSize: commonStyles.button_fontSize,
            boxSizing: "border-box",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "15px",
            border: "none",
            marginBottom: "20px",
            fontSize: commonStyles.button_fontSize,
            boxSizing: "border-box",
          }}
        />

        <button
          type="submit"
          disabled={submitting}
          style={{
            backgroundColor: commonStyles.white,
            border: "none",
            width: "100%",
            borderRadius: "15px",
            padding: "12px",
            color: commonStyles.purple,
            fontSize: commonStyles.button_fontSize,
            fontWeight: commonStyles.button_fontWeight,
            cursor: submitting ? "not-allowed" : "pointer",
            opacity: submitting ? 0.6 : 1,
          }}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}