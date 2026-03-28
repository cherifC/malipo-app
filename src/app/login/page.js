"use client";
import { useState } from "react";
import { supabase } from "../../../supabaseClient";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" ou "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setChargement(true);
    setMessage("");

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage("Email ou mot de passe incorrect.");
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage("Erreur : " + error.message);
      } else {
        setMessage("Compte créé ! Vérifie ton email pour confirmer, puis connecte-toi.");
        setMode("login");
      }
    }
    setChargement(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
      <div style={{ background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" }}>

        <h1 style={{ textAlign: "center", color: "#2c3e50", marginBottom: "8px", fontSize: "28px" }}>Malipo</h1>
        <p style={{ textAlign: "center", color: "#7f8c8d", marginBottom: "30px" }}>Gestion de Caisse</p>

        <div style={{ display: "flex", marginBottom: "24px", borderRadius: "8px", overflow: "hidden", border: "2px solid #3498db" }}>
          <button
            onClick={() => setMode("login")}
            style={{ flex: 1, padding: "10px", border: "none", cursor: "pointer", fontWeight: "bold", background: mode === "login" ? "#3498db" : "white", color: mode === "login" ? "white" : "#3498db" }}
          >
            Connexion
          </button>
          <button
            onClick={() => setMode("register")}
            style={{ flex: 1, padding: "10px", border: "none", cursor: "pointer", fontWeight: "bold", background: mode === "register" ? "#3498db" : "white", color: mode === "register" ? "white" : "#3498db" }}
          >
            Créer un compte
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#2c3e50", fontWeight: "bold", fontSize: "14px" }}>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton@email.com"
              style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#2c3e50", fontWeight: "bold", fontSize: "14px" }}>Mot de passe</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>

          {message && (
            <div style={{ padding: "12px", borderRadius: "8px", marginBottom: "16px", background: message.includes("créé") ? "#d4edda" : "#f8d7da", color: message.includes("créé") ? "#155724" : "#721c24", fontSize: "14px" }}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={chargement}
            style={{ width: "100%", padding: "14px", background: chargement ? "#95a5a6" : "#2c3e50", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "bold", cursor: chargement ? "not-allowed" : "pointer" }}
          >
            {chargement ? "..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
          </button>
        </form>
      </div>
    </div>
  );
}
