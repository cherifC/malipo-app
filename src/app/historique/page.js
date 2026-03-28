"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../../supabaseClient";
import Link from "next/link";

export default function Historique() {
  const [ventes, setVentes] = useState([]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) chargerVentes(user.id);
    });
  }, []);

  async function chargerVentes(userId) {
    const { data, error } = await supabase
      .from("ventes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur Supabase:", error.message);
    } else {
      setVentes(data);
    }
  }

  const totalGagné = ventes.reduce((acc, v) => acc + (v.prix_vente || 0), 0);

  function formaterDate(dateStr) {
    return new Date(dateStr).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "900px", margin: "auto" }}>
      <Link href="/" style={{ color: "#3498db", fontWeight: "bold", textDecoration: "none" }}>
        ← Retour à l'Inventaire
      </Link>

      <h1 style={{ color: "#2c3e50", marginTop: "20px" }}>Historique des Ventes</h1>

      <div style={{ background: "#27ae60", color: "white", padding: "20px", borderRadius: "12px", marginBottom: "30px" }}>
        <p style={{ margin: 0, opacity: 0.9 }}>Chiffre d'affaires total</p>
        <h2 style={{ margin: "5px 0 0 0", fontSize: "32px" }}>{totalGagné.toLocaleString()} FCFA</h2>
        <p style={{ margin: "6px 0 0 0", opacity: 0.8, fontSize: "14px" }}>{ventes.length} vente{ventes.length > 1 ? "s" : ""} enregistrée{ventes.length > 1 ? "s" : ""}</p>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", background: "white", boxShadow: "0 4px 6px rgba(0,0,0,0.1)", borderRadius: "8px", overflow: "hidden" }}>
          <thead>
            <tr style={{ background: "#2c3e50", color: "white", textAlign: "left" }}>
              <th style={{ padding: "15px" }}>Date</th>
              <th style={{ padding: "15px" }}>Article</th>
              <th style={{ padding: "15px" }}>Qté vendue</th>
              <th style={{ padding: "15px" }}>Montant</th>
            </tr>
          </thead>
          <tbody>
            {ventes.length > 0 ? (
              ventes.map((v) => (
                <tr key={v.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "15px", color: "#7f8c8d", fontSize: "14px" }}>{formaterDate(v.created_at)}</td>
                  <td style={{ padding: "15px", fontWeight: "bold" }}>{v.nom_article}</td>
                  <td style={{ padding: "15px", textAlign: "center" }}>{v.quantite_vendue ?? 1}</td>
                  <td style={{ padding: "15px", color: "#27ae60", fontWeight: "bold" }}>{v.prix_vente?.toLocaleString()} FCFA</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ padding: "30px", textAlign: "center", color: "#999" }}>
                  Aucune vente enregistrée pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
