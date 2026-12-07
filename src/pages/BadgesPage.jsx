import React, { useEffect, useState } from 'react';
import { Award, ExternalLink, Share2 } from 'lucide-react';
import { mesBadges, repondreProposition, choisirPartage, retirerBadge, messageErreur } from '../firebase.js';
import { imageBadge } from '../badgeImage.js';

// PCGI 87 — PWA salarié : « Mes badges ». Tout passe par le serveur.
// Un badge n'est visible de personne tant que le salarié ne choisit pas de le montrer.

const dateFr = (v) => (v ? new Date(v).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '');

// Le serveur n'indique pas la famille des propositions : on la déduit de l'identifiant du badge.
const familleDe = (badgeId) => (/^lp-|^syn-langage$/.test(String(badgeId)) ? 'langage' : 'savoir-etre');

function Proposition({ p, onFait, onErreur }) {
  const [remplacer, setRemplacer] = useState(true);
  const [avecCommentaire, setAvecCommentaire] = useState(true);
  const [envoi, setEnvoi] = useState(false);

  async function repondre(accepter) {
    setEnvoi(true);
    onErreur('');
    try {
      await repondreProposition({
        evaluationId: p.evaluationId, accepter,
        garderAncien: !remplacer, avecCommentaire,
      });
      onFait(accepter ? `Bravo ! Le badge « ${p.nom} » est à vous. Il reste privé tant que vous ne choisissez pas de le montrer.` : 'C\'est noté : ce badge ne vous sera pas délivré.');
    } catch (err) {
      onErreur(messageErreur(err));
      setEnvoi(false);
    }
  }

  return (
    <div className="card" style={{ border: '2px solid #f59e0b', background: '#fffbeb' }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <img src={imageBadge({ famille: p.famille || familleDe(p.badgeId), icone: p.icone, niveau: p.niveau, synthese: p.synthese })} alt="" width="84" height="84" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ fontSize: '1rem', color: 'var(--navy)' }}>{p.nom}{p.niveauNom ? ` — ${p.niveauNom}` : ''}</strong>
          <p style={{ marginTop: 2 }}>Votre équipe vous propose ce badge.</p>
        </div>
      </div>

      {p.criteres?.length ? (
        <>
          <p style={{ marginTop: 10, color: 'var(--navy)', fontWeight: 600 }}>Ce que l'équipe a observé :</p>
          <ul style={{ margin: '4px 0 0 18px', fontSize: '0.88rem' }}>{p.criteres.map((c) => <li key={c}>{c}</li>)}</ul>
        </>
      ) : p.composants?.length ? (
        <p style={{ marginTop: 10 }}>Vous avez obtenu : {p.composants.join(', ')}.</p>
      ) : null}

      {p.commentaire ? (
        <label className="case-a-cocher" style={{ marginTop: 12 }}>
          <input type="checkbox" checked={avecCommentaire} onChange={(e) => setAvecCommentaire(e.target.checked)} />
          <span>
            Montrer le commentaire de l'équipe avec mon badge : « {p.commentaire} »
            <small>Vous pouvez décocher : vous gardez le badge sans le commentaire.</small>
          </span>
        </label>
      ) : null}

      {p.remplaceraitNiveau ? (
        <div style={{ marginTop: 10, fontSize: '0.85rem' }}>
          <p style={{ color: 'var(--navy)', fontWeight: 600 }}>Vous avez déjà ce badge (niveau {p.remplaceraitNiveau}).</p>
          <label className="case-a-cocher"><input type="radio" name={`r${p.evaluationId}`} checked={remplacer} onChange={() => setRemplacer(true)} /><span>Remplacer l'ancien par le nouveau</span></label>
          <label className="case-a-cocher"><input type="radio" name={`r${p.evaluationId}`} checked={!remplacer} onChange={() => setRemplacer(false)} /><span>Garder les deux</span></label>
        </div>
      ) : null}

      <p style={{ fontSize: '0.78rem', marginTop: 10 }}>
        En acceptant, le badge devient le vôtre. Personne d'autre ne peut le voir tant que vous ne choisissez pas de le montrer.
      </p>
      <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
        <button type="button" className="btn btn-primary" disabled={envoi} onClick={() => repondre(true)}>{envoi ? 'Patientez…' : 'J\'accepte'}</button>
        <button type="button" className="btn btn-ghost" disabled={envoi} onClick={() => repondre(false)}>Je refuse</button>
      </div>
    </div>
  );
}

function MonBadge({ b, onChange, onErreur, onInfo }) {
  const [envoi, setEnvoi] = useState(false);
  const [retrait, setRetrait] = useState(false);
  const remplace = b.statut === 'remplace';

  async function basculer() {
    setEnvoi(true);
    onErreur('');
    try {
      await choisirPartage(b.uid, !b.partage);
      onInfo(!b.partage ? 'Votre badge est maintenant visible avec son lien.' : 'Votre badge n\'est plus visible : le lien ne marche plus.');
      await onChange();
    } catch (err) {
      onErreur(messageErreur(err));
    }
    setEnvoi(false);
  }

  async function partager() {
    try {
      if (navigator.share) {
        await navigator.share({ title: `${b.nom} — Badge PCGI 87`, url: b.lien });
      } else {
        await navigator.clipboard.writeText(b.lien);
        onInfo('Lien copié. Vous pouvez le coller dans votre CV ou un message.');
      }
    } catch { /* partage annulé */ }
  }

  async function retirer() {
    setEnvoi(true);
    onErreur('');
    try {
      await retirerBadge(b.uid);
      onInfo('Le badge a été retiré.');
      await onChange();
    } catch (err) {
      onErreur(messageErreur(err));
      setEnvoi(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <img src={imageBadge({ famille: b.famille, icone: b.icone, niveau: b.niveau, synthese: b.synthese })} alt={`Badge ${b.nom}${b.niveauNom ? ', niveau ' + b.niveauNom : ''}`} width="84" height="84" style={{ flexShrink: 0, opacity: remplace ? 0.6 : 1 }} />
        <div>
          <strong style={{ fontSize: '1rem', color: 'var(--navy)' }}>{b.nom}{b.niveauNom ? ` — ${b.niveauNom}` : ''}</strong>
          <p style={{ marginTop: 2 }}>Obtenu le {dateFr(b.emisLe)}</p>
          <span className={`badge ${b.partage ? 'badge-green' : 'badge-gray'}`} style={{ marginTop: 6 }}>
            {remplace ? 'Remplacé par un niveau supérieur' : b.partage ? 'Visible avec le lien' : 'Privé (vous seul(e))'}
          </span>
        </div>
      </div>

      {b.partage ? (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={partager}><Share2 size={16} aria-hidden="true" /> Partager le lien</button>
          <a className="btn btn-ghost" href={b.lien} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> Voir la page</a>
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className={b.partage ? 'btn btn-ghost' : 'btn btn-primary'} style={{ width: 'auto' }} disabled={envoi} onClick={basculer}>
          {b.partage ? 'Ne plus montrer' : 'Montrer mon badge'}
        </button>
        {!retrait ? (
          <button type="button" className="lien" onClick={() => setRetrait(true)}>Retirer ce badge</button>
        ) : (
          <span className="agenda-confirmer">
            Retirer définitivement ?
            <button type="button" className="btn btn-danger" disabled={envoi} onClick={retirer}>Oui</button>
            <button type="button" className="btn btn-ghost" onClick={() => setRetrait(false)}>Non</button>
          </span>
        )}
      </div>
      {!b.partage ? (
        <p style={{ fontSize: '0.78rem', marginTop: 8 }}>
          Quand vous le montrez, la page du badge ne contient ni votre nom, ni votre structure. Seule la personne qui a le lien peut la voir.
        </p>
      ) : null}
    </div>
  );
}

export default function BadgesPage({ onAttente }) {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');

  const charger = async () => {
    try {
      const res = await mesBadges();
      setDonnees({ propositions: res?.propositions || [], badges: res?.badges || [] });
      onAttente?.((res?.propositions || []).length);
    } catch (err) {
      setErreur(messageErreur(err));
      setDonnees({ propositions: [], badges: [] });
    }
  };
  useEffect(() => { charger(); /* eslint-disable-next-line */ }, []);

  const fait = async (texte) => { setInfo(texte); await charger(); };

  return (
    <main className="page-content">
      <div className="page-header">
        <h1>Mes badges</h1>
        <p>Ce que votre équipe a observé dans votre travail</p>
      </div>

      {info ? <div className="info-box" role="status" style={{ margin: '12px 16px 0' }}>✓ {info}</div> : null}
      {erreur ? <div className="error-box" role="alert" style={{ margin: '12px 16px 0' }}>{erreur}</div> : null}
      {donnees === null ? <p style={{ textAlign: 'center', marginTop: 30 }}>Chargement…</p> : null}

      {donnees?.propositions.length ? (
        <>
          <div className="section-label">À vous de répondre ({donnees.propositions.length})</div>
          {donnees.propositions.map((p) => <Proposition key={p.evaluationId} p={p} onFait={fait} onErreur={setErreur} />)}
        </>
      ) : null}

      {donnees && donnees.badges.length ? (
        <>
          <div className="section-label">Mes badges ({donnees.badges.length})</div>
          {donnees.badges.map((b) => <MonBadge key={b.uid} b={b} onChange={charger} onErreur={setErreur} onInfo={setInfo} />)}
        </>
      ) : null}

      {donnees && !donnees.badges.length && !donnees.propositions.length ? (
        <div className="empty-state" style={{ marginTop: 40 }}>
          <Award size={40} aria-hidden="true" />
          <p>Pas encore de badge.</p>
          <p style={{ marginTop: 6, fontSize: '0.78rem' }}>
            Un badge reconnaît ce que votre équipe a vu de vous au travail pendant au moins 2 mois : ponctualité, sécurité, travail en équipe, langage professionnel… Vous choisissez ensuite de le montrer ou non, par exemple sur votre CV.
          </p>
        </div>
      ) : null}
    </main>
  );
}
