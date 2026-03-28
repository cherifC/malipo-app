"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../supabaseClient";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [produits, setProduits] = useState([]);
  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [quantite, setQuantite] = useState("");
  const [recherche, setRecherche] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ nom: "", prix: "", quantite: "" });
  const [qtesVente, setQtesVente] = useState({});

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) chargerProduits(user.id);
    });
  }, []);

  async function chargerProduits(userId) {
    const { data } = await supabase
      .from("produits")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (data) setProduits(data);
  }

  const totalInventaire = produits.reduce((acc, p) => acc + (p.prix * p.quantite), 0);

  async function ajouterProduit() {
    if (nom !== "" && prix !== "" && quantite !== "") {
      const { error } = await supabase.from("produits").insert([{
        nom,
        prix: parseInt(prix),
        quantite: parseInt(quantite),
        user_id: user.id,
      }]);
      if (!error) { setNom(""); setPrix(""); setQuantite(""); chargerProduits(user.id); }
    }
  }

  function getQteVente(id) {
    return qtesVente[id] ?? 1;
  }

  async function vendreProduit(p) {
    const qte = getQteVente(p.id);
    if (p.quantite < qte) return alert("Stock insuffisant !");
    const { error } = await supabase
      .from("produits")
      .update({ quantite: p.quantite - qte })
      .eq("id", p.id)
      .eq("user_id", user.id);
    if (!error) {
      await supabase.from("ventes").insert([{
        nom_article: p.nom,
        prix_vente: p.prix * qte,
        quantite_vendue: qte,
        user_id: user.id,
      }]);
      setQtesVente((prev) => ({ ...prev, [p.id]: 1 }));
      chargerProduits(user.id);
    }
  }

  function commencerEdit(p) {
    setEditingId(p.id);
    setEditData({ nom: p.nom, prix: p.prix, quantite: p.quantite });
  }

  async function sauvegarderEdit() {
    const { error } = await supabase
      .from("produits")
      .update({ nom: editData.nom, prix: parseInt(editData.prix), quantite: parseInt(editData.quantite) })
      .eq("id", editingId)
      .eq("user_id", user.id);
    if (!error) { setEditingId(null); chargerProduits(user.id); }
  }

  async function supprimerProduit(p) {
    if (!confirm(`Supprimer "${p.nom}" définitivement ?`)) return;
    const { error } = await supabase.from("produits").delete().eq("id", p.id).eq("user_id", user.id);
    if (!error) chargerProduits(user.id);
  }

  async function seDeconnecter() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const produitsFiltrés = produits.filter((p) =>
    p.nom.toLowerCase().includes(recherche.toLowerCase())
  );

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "auto" }}>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "10px" }}>
        <h1 style={{ color: "#2c3e50", margin: 0 }}>Malipo - Gestion de Caisse</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "13px", color: "#7f8c8d" }}>{user?.email}</span>
          <button onClick={seDeconnecter} style={styles.btnDeconnexion}>Déconnexion</button>
        </div>
      </div>

      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <Link href="/historique" style={styles.btnHistorique}>
          Voir l'Historique des Ventes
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
        style={{ ...styles.input, width: "100%", marginBottom: "20px", border: "2px solid #3498db", boxSizing: "border-box" }}
        placeholder="Rechercher un article..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />

      <div style={{ overflowX: "auto" }}>
        <table style={styles.table}>
          <thead>
            <tr style={{ background: "#2c3e50", color: "white" }}>
              <th style={styles.th}>Article</th>
              <th style={styles.th}>Prix</th>
              <th style={styles.th}>Stock</th>
              <th style={styles.th}>Vendre</th>
              <th style={styles.th}>Gestion</th>
            </tr>
          </thead>
          <tbody>
            {produitsFiltrés.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: "20px", textAlign: "center", color: "#999" }}>
                  Aucun produit pour le moment.
                </td>
              </tr>
            ) : (
              produitsFiltrés.map((p) =>
                editingId === p.id ? (
                  <tr key={p.id} style={{ background: "#fffbea", borderBottom: "1px solid #eee" }}>
                    <td style={styles.td}>
                      <input value={editData.nom} onChange={(e) => setEditData({ ...editData, nom: e.target.value })} style={styles.inputSmall} />
                    </td>
                    <td style={styles.td}>
                      <input type="number" value={editData.prix} onChange={(e) => setEditData({ ...editData, prix: e.target.value })} style={styles.inputSmall} />
                    </td>
                    <td style={styles.td}>
                      <input type="number" value={editData.quantite} onChange={(e) => setEditData({ ...editData, quantite: e.target.value })} style={styles.inputSmall} />
                    </td>
                    <td style={styles.td} colSpan="2">
                      <button onClick={sauvegarderEdit} style={styles.btnSauvegarder}>Sauvegarder</button>
                      <button onClick={() => setEditingId(null)} style={{ ...styles.btnAnnuler, marginLeft: "8px" }}>Annuler</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={styles.td}>{p.nom}</td>
                    <td style={styles.td}>{p.prix?.toLocaleString()} FCFA</td>
                    <td style={{ ...styles.td, fontWeight: "bold", color: p.quantite === 0 ? "#e74c3c" : "inherit" }}>
                      {p.quantite === 0 ? "Épuisé" : p.quantite}
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <input
                          type="number"
                          min="1"
                          max={p.quantite}
                          value={getQteVente(p.id)}
                          onChange={(e) => setQtesVente((prev) => ({ ...prev, [p.id]: Math.max(1, parseInt(e.target.value) || 1) }))}
                          style={{ width: "52px", padding: "6px", borderRadius: "6px", border: "1px solid #ccc", textAlign: "center" }}
                        />
                        <button onClick={() => vendreProduit(p)} style={styles.btnVendre} disabled={p.quantite === 0}>
                          Vendre
                        </button>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => commencerEdit(p)} style={styles.btnModifier}>Modifier</button>
                      <button onClick={() => supprimerProduit(p)} style={{ ...styles.btnSupprimer, marginLeft: "6px" }}>Supprimer</button>
                    </td>
                  </tr>
                )
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  input: { padding: "12px", borderRadius: "6px", border: "1px solid #ccc", flex: "1" },
  inputSmall: { padding: "8px", borderRadius: "6px", border: "1px solid #ccc", width: "100%", boxSizing: "border-box" },
  btnAjouter: { padding: "12px 20px", background: "#2ecc71", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" },
  table: { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "8px", overflow: "hidden" },
  th: { padding: "15px", textAlign: "left" },
  td: { padding: "12px 15px" },
  btnVendre: { background: "#3498db", color: "white", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" },
  btnModifier: { background: "#f39c12", color: "white", border: "none", padding: "7px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  btnSupprimer: { background: "#e74c3c", color: "white", border: "none", padding: "7px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" },
  btnSauvegarder: { background: "#2ecc71", color: "white", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" },
  btnAnnuler: { background: "#95a5a6", color: "white", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer" },
  btnHistorique: { display: "inline-block", padding: "10px 20px", background: "#3498db", color: "white", textDecoration: "none", borderRadius: "8px", fontWeight: "bold", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" },
  btnDeconnexion: { padding: "8px 14px", background: "#e74c3c", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" },
};
