"use client";
import { useState, useEffect } from "react";
// On met TROIS fois les points pour sortir de : 1. historique, 2. app, 3. src
import { supabase } from "../../../supabaseClient"; 
import Link from "next/link";

export default function Historique() {
  const [ventes, setVentes] = useState([]);

  async function chargerVentes() {
    const { data, error } = await supabase
      .from("ventes")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (error) {
      console.error("Erreur Supabase:", error.message);
    } else {
      setVentes(data);
    }
  }

  useEffect(() => {
    chargerVentes();
  }, []);

  const totalGagné = ventes.reduce((acc, v) => acc + (v.prix_vente || 0), 0);

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "800px", margin: "auto" }}>
      <Link href="/" style={{ color: "#3498db", fontWeight: "bold", textDecoration: "none" }}>
        ← Retour à l'Inventaire
      </Link>
      
      <h1 style={{ color: "#2c3e50", marginTop: "20px" }}>Historique des Ventes</h1>

      <div style={{ background: "#27ae60", color: "white", padding: "20px", borderRadius: "12px", marginBottom: "30px" }}>
        <p style={{ margin: 0 }}>Chiffre d'affaires total</p>
        <h2 style={{ margin: 0, fontSize: "32px" }}>{totalGagné.toLocaleString()} FCFA</h2>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", background: "white", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
        <thead>
          <tr style={{ background: "#2c3e50", color: "white", textAlign: "left" }}>
            <th style={{ padding: "15px" }}>Article</th>
            <th style={{ padding: "15px" }}>Prix</th>
          </tr>
        </thead>
        <tbody>
          {ventes.length > 0 ? (
            ventes.map((v) => (
              <tr key={v.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: "15px", fontWeight: "bold" }}>{v.nom_article}</td>
                <td style={{ padding: "15px" }}>{v.prix_vente?.toLocaleString()} FCFA</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="2" style={{ padding: "15px", textAlign: "center", color: "#999" }}>
                Aucune vente enregistrée pour le moment.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}