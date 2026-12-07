import React, { useEffect, useMemo, useState } from 'react';
import { mesSessionsChoix, inscrireSessionChoix, desinscrireSessionChoix, messageErreur } from '../firebase.js';

// PCGI 87 — PWA salarié : « Ateliers et rendez-vous ». Le salarié choisit parmi les dates proposées.
// Les autres salariés ne sont jamais visibles ; l'équipe voit qui s'est inscrit.

const jour = (iso) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const hm = (iso) => iso.slice(11, 16).replace(':', ' h ');

function LigneDate({ s, envoi, onChoisir, onAnnuler }) {
  const bloque = s.complet && !s.inscrit;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 0', borderTop: '1px solid #eee' }}>
      <div>
        <strong style={{ textTransform: 'capitalize' }}>{jour(s.debut)}</strong>
        <div>{hm(s.debut)}{s.fin ? ` à ${hm(s.fin)}` : ''}</div>
        {s.refuse ? <div style={{ fontSize: '0.78rem', color: '#92400e' }}>Inscription non retenue. Parlez-en à votre CIP.</div> : null}
        {s.placesRestantes != null && s.type !== 'rdv' ? (
          <div style={{ fontSize: '0.78rem' }}>{s.complet ? 'Complet' : `${s.placesRestantes} place${s.placesRestantes > 1 ? 's' : ''} restante${s.placesRestantes > 1 ? 's' : ''}`}</div>
        ) : null}
      </div>
      {s.inscrit ? (
        <div style={{ textAlign: 'right' }}>
          {s.valide
            ? <span className="badge badge-green">✓ Validé · dans votre agenda</span>
            : <span className="badge badge-gray">⏳ En attente de validation par votre CIP</span>}
          <div><button type="button" className="btn btn-ghost" disabled={envoi} onClick={() => onAnnuler(s)} style={{ marginTop: 4 }}>Me désinscrire</button></div>
        </div>
      ) : (
        <button type="button" className="btn btn-primary" disabled={envoi || bloque} onClick={() => onChoisir(s)}>{bloque ? 'Complet' : 'Je choisis'}</button>
      )}
    </div>
  );
}

export default function ChoixPage({ onAChoisir }) {
  const [sessions, setSessions] = useState(null);
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const charger = async () => {
    try {
      const r = await mesSessionsChoix();
      setSessions(r?.sessions || []);
    } catch (err) {
      setErreur(messageErreur(err));
      setSessions([]);
    }
  };
  useEffect(() => { charger(); }, []);

  const groupes = useMemo(() => {
    const m = new Map();
    (sessions || []).forEach((s) => {
      if (!m.has(s.groupe)) m.set(s.groupe, []);
      m.get(s.groupe).push(s);
    });
    return [...m.values()];
  }, [sessions]);

  useEffect(() => {
    onAChoisir?.(groupes.filter((g) => g.some((s) => s.unSeulChoix) && !g.some((s) => s.inscrit)).length);
  }, [groupes]); // eslint-disable-line

  async function agir(fn, s, texte) {
    setEnvoi(true);
    setErreur('');
    setInfo('');
    try {
      await fn(s.id);
      setInfo(texte);
    } catch (err) {
      setErreur(messageErreur(err));
    }
    await charger();
    setEnvoi(false);
  }

  return (
    <main className="page-content">
      <div className="page-header">
        <h1>Ateliers et rendez-vous</h1>
        <p>Choisissez la date qui vous convient</p>
      </div>
      {info ? <div className="info-box" role="status" style={{ margin: '12px 16px 0' }}>✓ {info}</div> : null}
      {erreur ? <div className="error-box" role="alert" style={{ margin: '12px 16px 0' }}>{erreur}</div> : null}
      {sessions === null ? <p style={{ textAlign: 'center', marginTop: 30 }}>Chargement…</p> : null}
      {sessions && !groupes.length ? <p style={{ textAlign: 'center', marginTop: 30 }}>Rien à choisir pour le moment.</p> : null}
      <div style={{ padding: '0 16px' }}>
        {groupes.map((g) => (
          <div key={g[0].groupe} className="card" style={{ marginTop: 12 }}>
            <strong style={{ color: 'var(--navy)', fontSize: '1rem' }}>{g[0].type === 'rdv' ? '🗓️' : '👥'} {g[0].titre}</strong>
            {g[0].intervenant ? <p style={{ marginTop: 2 }}>Avec {g[0].intervenant}</p> : null}
            {g[0].lieu ? <p>📍 {g[0].lieu}</p> : null}
            {g[0].description ? <p style={{ marginTop: 4 }}>{g[0].description}</p> : null}
            {g[0].unSeulChoix ? <p style={{ fontSize: '0.78rem', marginTop: 4 }}>Une seule date à choisir. Vous pouvez en changer. Votre CIP valide ensuite votre choix.</p> : null}
            {g.map((s) => (
              <LigneDate key={s.id} s={s} envoi={envoi}
                onChoisir={(x) => agir(inscrireSessionChoix, x, x.unSeulChoix && g.some((y) => y.inscrit) ? 'Votre date a été changée.' : 'Votre demande est enregistrée. Votre CIP doit la valider : elle apparaîtra alors dans votre agenda.')}
                onAnnuler={(x) => agir(desinscrireSessionChoix, x, 'Vous êtes désinscrit(e).')} />
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
