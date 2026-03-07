"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../supabaseClient"; 
import Link from "next/link"; // L'outil pour changer de page

export default function Home() {
  const [produits, setProduits] = useState([]);
  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [quantite, setQuantite] = useState("");
  const [recherche, setRecherche] = useState("");

  async function chargerProduits() {
    const { data } = await supabase.from("produits").select("*").order("created_at", { ascending: false });
    if (data) setProduits(data);
  }

  useEffect(() => {
    chargerProduits();
  }, []);

  const totalInventaire = produits.reduce((acc, p) => acc + (p.prix * p.quantite), 0);

  async function ajouterProduit() {
    if (nom !== "" && prix !== "" && quantite !== "") {
      const { error } = await supabase.from("produits").insert([{ nom, prix: parseInt(prix), quantite: parseInt(quantite) }]);
      if (!error) { setNom(""); setPrix(""); setQuantite(""); chargerProduits(); }
    }
  }

  async function vendreProduit(p) {
    if (p.quantite <= 0) return alert("Stock épuisé !");
    const { error: errorStock } = await supabase.from("produits").update({ quantite: p.quantite - 1 }).eq("nom", p.nom);
    if (!errorStock) {
      await supabase.from("ventes").insert([{ nom_article: p.nom, prix_vente: p.prix, quantite_vendue: 1 }]);
      chargerProduits();
    }
  }

  const produitsFiltrés = produits.filter((p) => p.nom.toLowerCase().includes(recherche.toLowerCase()));

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "900px", margin: "auto" }}>
      <h1 style={{ color: "#2c3e50", textAlign: "center", marginBottom: "10px" }}>Malipo - Gestion de Caisse</h1>
      
      {/* LE NOUVEAU BOUTON DE NAVIGATION */}
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <Link href="/historique" style={{ 
          display: "inline-block", 
          padding: "10px 20px", 
          background: "#3498db", 
          color: "white", 
          textDecoration: "none", 
          borderRadius: "8px", 
          fontWeight: "bold",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
          📊 Voir l'Historique des Ventes
        </Link>
      </div>

      <div style={{ background: "#2c3e50", color: "white", padding: "20px", borderRadius: "12px", marginBottom: "20px", textAlign: "center" }}>
        <p style={{ margin: 0, opacity: 0.8 }}>Valeur totale du stock</p>
        <h2 style={{ margin: "5px 0 0 0", fontSize: "32px" }}>{totalInventaire.toLocaleString()} FCFA</h2>
      </div>

      <div style={{ background: "#f4f4f4", padding: "20px", borderRadius: "12px", marginBottom: "30px", border: "1px solid #ddd" }}>
        <h3 style={{ marginTop: 0 }}>Arrivage</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input style={styles.input} placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} />
          <input style={styles.input} placeholder="Prix" type="number" value={prix} onChange={(e) => setPrix(e.target.value)} />
          <input style={styles.input} placeholder="Qté" type="number" value={quantite} onChange={(e) => setQuantite(e.target.value)} />
          <button onClick={ajouterProduit} style={styles.btnAjouter}>Enregistrer</button>
        </div>
      </div>

      <input 
        style={{ ...styles.input, width: "100%", marginBottom: "20px", border: "2px solid #3498db" }}
        placeholder="🔍 Rechercher un article..." 
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)} 
      />

      <table style={styles.table}>
        <thead>
          <tr style={{ background: "#2c3e50", color: "white" }}>
            <th style={styles.th}>Article</th>
            <th style={styles.th}>Prix</th>
            <th style={styles.th}>Stock</th>
            <th style={styles.th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {produitsFiltrés.map((p) => (
            <tr key={p.nom + p.created_at} style={{ borderBottom: '1px solid #eee' }}>
              <td style={styles.td}>{p.nom}</td>
              <td style={styles.td}>{p.prix?.toLocaleString()} FCFA</td>
              <td style={styles.td}>{p.quantite}</td>
              <td style={styles.td}>
                <button onClick={() => vendreProduit(p)} style={styles.btnVendre}>Vendre</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  input: { padding: "12px", borderRadius: "6px", border: "1px solid #ccc", flex: "1" },
  btnAjouter: { padding: "12px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "8px", overflow: "hidden" },
  th: { padding: "15px", textAlign: "left" },
  td: { padding: "15px" },
  btnVendre: { background: "#3498db", color: "white", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }
};