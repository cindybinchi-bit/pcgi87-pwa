import React, { useEffect, useState } from 'react';
import { LogOut, MessageSquare, KeyRound, ShieldCheck, Target } from 'lucide-react';
import { seDeconnecter } from '../firebase.js';
import { formatDate, classeStatut, initiales, CONTACTS_STRUCTURES } from '../utils.js';
import { enregistrerMonProjet } from '../donnees.js';

export default function ProfilPage({ fiche, structureId, onNavigate, onChangerCode, onConfidentialite }) {
  const structure = CONTACTS_STRUCTURES[structureId]?.nom || '';
  const [projet, setProjet] = useState(fiche.projetSalarie || '');
  const [modifie, setModifie] = useState(false);
  const [etat, setEtat] = useState(''); // '' | 'envoi' | 'ok' | 'erreur'

  // Si le texte change ailleurs (autre téléphone), on le reprend tant qu'on n'écrit pas.
  useEffect(() => {
    if (!modifie) setProjet(fiche.projetSalarie || '');
  }, [fiche.projetSalarie, modifie]);

  async function enregistrer() {
    setEtat('envoi');
    try {
      await enregistrerMonProjet(fiche, structureId, projet);
      setModifie(false);
      setEtat('ok');
    } catch {
      setEtat('erreur');
    }
  }
  return (
    <main className="page-content">
      <div className="profile-hero">
        <div className="profile-avatar" aria-hidden="true">{initiales(fiche.prenom, fiche.nom)}</div>
        <h1>{fiche.prenom} {fiche.nom}</h1>
        {structure ? <p>{structure}</p> : null}
        {fiche.statut ? <div style={{ marginTop: 10 }}><span className={`badge ${classeStatut(fiche.statut)}`}>{fiche.statut}</span></div> : null}
      </div>

      <div className="section-label" style={{ marginTop: 8 }}>Mes informations</div>
      <div className="card">
        <div className="info-row"><span>Nom complet</span><span>{fiche.prenom} {fiche.nom}</span></div>
        <div className="info-row"><span>Email</span><span>{fiche.email || '—'}</span></div>
        <div className="info-row"><span>Téléphone</span><span>{fiche.telephone || '—'}</span></div>
        <div className="info-row"><span>Date d'entrée</span><span>{formatDate(fiche.dateEntree)}</span></div>
        <div className="info-row" style={{ borderBottom: 'none' }}><span>Prescripteur</span><span>{fiche.prescripteur || '—'}</span></div>
      </div>
      <p style={{ fontSize: '0.78rem', padding: '0 20px 8px' }}>
        Une information est fausse ? Demandez à votre référent(e) de la corriger (droit de rectification).
      </p>

      <div className="section-label">Mon projet professionnel</div>
      <div className="card">
        <label htmlFor="mon-projet" style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
          Le métier ou la formation vers lesquels vous voulez aller. Vous pouvez le modifier quand vous voulez.
        </label>
        <textarea
          id="mon-projet"
          rows={5}
          maxLength={2000}
          value={projet}
          disabled={etat === 'envoi'}
          onChange={(e) => { setProjet(e.target.value); setModifie(true); setEtat(''); }}
          placeholder="Ex : devenir agent d'entretien d'espaces verts, passer le permis puis chercher un CDI"
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" style={{ width: 'auto', padding: '10px 18px' }}
            onClick={enregistrer} disabled={!modifie || etat === 'envoi'}>
            {etat === 'envoi' ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          {etat === 'ok' && !modifie ? <span style={{ fontSize: '0.82rem', color: 'var(--green-700, #047857)' }}>✓ Enregistré. Votre référent(e) le voit.</span> : null}
          {!modifie && etat !== 'ok' && fiche.projetSalarieMajLe
            ? <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Modifié le {formatDate(fiche.projetSalarieMajLe)}</span> : null}
        </div>
        {etat === 'erreur' ? <div className="error-box" role="alert" style={{ marginTop: 8 }}>Enregistrement impossible. Vérifiez votre connexion et réessayez.</div> : null}
      </div>

      {fiche.projetProfessionnel ? (
        <>
          <div className="section-label">Projet travaillé avec ma CIP</div>
          <div className="card" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Target size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2, color: 'var(--blue-700)' }} />
            <p style={{ margin: 0, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{fiche.projetProfessionnel}</p>
          </div>
          <p style={{ fontSize: '0.78rem', padding: '0 20px 8px' }}>
            Écrit par votre référent(e) lors de vos entretiens. Pour le faire évoluer, parlez-en à la prochaine rencontre.
          </p>
        </>
      ) : null}

      <div className="section-label">Sécurité et confidentialité</div>
      <div className="card" style={{ display: 'grid', gap: 10 }}>
        <button type="button" className="btn btn-secondary" onClick={() => onNavigate('messages')} style={{ justifyContent: 'flex-start' }}>
          <MessageSquare size={18} aria-hidden="true" /> Écrire à ma structure
        </button>
        <button type="button" className="btn btn-secondary" onClick={onChangerCode} style={{ justifyContent: 'flex-start' }}>
          <KeyRound size={18} aria-hidden="true" /> Changer mon code d'accès
        </button>
        <button type="button" className="btn btn-secondary" onClick={onConfidentialite} style={{ justifyContent: 'flex-start' }}>
          <ShieldCheck size={18} aria-hidden="true" /> Mes données et mes droits
        </button>
        <button type="button" className="btn btn-danger" onClick={() => seDeconnecter()} style={{ justifyContent: 'flex-start' }}>
          <LogOut size={18} aria-hidden="true" /> Se déconnecter
        </button>
      </div>

      <p style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-subtle)', padding: 16 }}>
        Mon Espace PCGI 87 · version 2.0
      </p>
    </main>
  );
}
