export type Currency = 'USD' | 'CDF';
export type FeeStatus = 'pending' | 'paid';
export type Screen = 'accueil' | 'frais' | 'calendrier' | 'profil' | 'inscription' | 'bon';

export type Fee = {
  id: string; motif: string; amount: number; currency: Currency; amountWords: string;
  ref: string; status: FeeStatus; category: 'academique' | 'memoire' | 'inscription' | 'enrolement';
  channel?: string; paidAt?: string; dueLabel?: string;
};
export type Profile = {
  fullName: string; initials: string; promotion: string; faculty: string; filiere: string;
  matricule: string; phone: string; email: string;
};
export type Activity = { id: string; title: string; subtitle: string; amount: number; currency: Currency; dateLabel: string };
export type CalendarEvent = { id: string; date: string; category: string; title: string; timeLabel: string; location: string };

export const ACADEMIC_YEAR = '2026-2027';
export const INITIAL_PROFILE: Profile = {
  fullName: 'Grâce M.', initials: 'GM', promotion: 'L2 LMD',
  faculty: 'Faculté de Technologie Appliquée à la Gestion', filiere: 'Informatique de Gestion',
  matricule: 'HEC-2026-0419', phone: '+243 812 345 678', email: 'grace.m@hec-kinshasa.cd'
};
export const INITIAL_FEES: Fee[] = [
  { id: 'fee-depot-memoire', motif: 'Dépôt Mémoire', amount: 10000, currency: 'CDF', amountWords: 'dix mille francs congolais', ref: '7K2-48B-C19-05', status: 'pending', category: 'memoire', dueLabel: 'Échéance : 30 oct. 2026' },
  { id: 'fee-acad-acompte', motif: 'Frais Académiques / Acompte', amount: 200, currency: 'USD', amountWords: 'deux cents dollars américains', ref: '9A1-55X-D82-11', status: 'pending', category: 'academique', dueLabel: 'Échéance : 15 nov. 2026' },
  { id: 'fee-acad-solde', motif: 'Frais Académiques / Solde', amount: 100, currency: 'USD', amountWords: 'cent dollars américains', ref: '4M8-22K-P09-33', status: 'pending', category: 'academique', dueLabel: 'Échéance : 20 janv. 2027' },
  { id: 'fee-enrolement-s1', motif: 'Enrôlement Semestre 1', amount: 10, currency: 'USD', amountWords: 'dix dollars américains', ref: 'ENR-2026-104', status: 'paid', category: 'enrolement', channel: 'Rawbank (exemple)', paidAt: '2026-09-02' },
  { id: 'fee-reinscription-26', motif: 'Réinscription', amount: 10, currency: 'USD', amountWords: 'dix dollars américains', ref: 'INS-2026-019', status: 'paid', category: 'inscription', channel: 'Mobile Money (exemple)', paidAt: '2026-08-29' }
];
export const INITIAL_ACTIVITIES: Activity[] = [
  { id: 'act-tfc', title: 'Dépôt TFC', subtitle: 'Tranche 1 · Mobile Money (exemple)', amount: 15000, currency: 'CDF', dateLabel: '18 août 2026' },
  { id: 'act-acad-1', title: 'Frais académiques', subtitle: '1re tranche · Rawbank (exemple)', amount: 115, currency: 'USD', dateLabel: '12 août 2026' }
];
export const FACULTIES = [
  'Faculté des Sciences Économiques et de Gestion',
  'Faculté de Technologie Appliquée à la Gestion'
];
export const FILIERES = [
  'Entrepreneuriat', 'Comptabilité et Finance', 'Fiscalité et Douane', 'Logistique et Transport',
  'Marketing', 'Ressources Humaines', 'Banque & Assurance', 'Microfinance',
  'Administration des Réseaux', "Intelligence d'Affaires", 'Architecture Logicielle',
  'Entrepreneuriat Technologique', 'Secrétariat Médical', 'Secrétariat Juridique',
  'Secrétariat Comptable', 'Secrétariat Diplomatique'
];
export const OPERATORS = ['M-Pesa', 'Orange Money', 'Airtel Money', 'Afrimoney'];
export const EVENTS: CalendarEvent[] = [
  { id: 'evt-1', date: '2026-09-01', category: 'Inscription', title: "Période d'inscription en ligne 2026-2027", timeLabel: 'Toute la journée', location: 'Portail HEC-KIN Mobile' },
  { id: 'evt-2', date: '2026-09-01', category: 'Examen', title: 'Examen Deuxième Session', timeLabel: '08h30 – 12h30', location: 'Auditoire B · Campus Gombe' },
  { id: 'evt-3', date: '2026-09-08', category: 'Examen', title: 'Délibération Deuxième Session', timeLabel: '14h00 – 17h00', location: 'Direction Académique' },
  { id: 'evt-4', date: '2026-09-15', category: 'Inscription', title: 'Clôture des réinscriptions tardives', timeLabel: '16h30', location: 'Service de la Scolarité' },
  { id: 'evt-5', date: '2026-09-21', category: 'Cours', title: 'Rentrée solennelle & reprise des cours S1', timeLabel: '08h00', location: 'Grand Amphithéâtre HEC-KIN' },
  { id: 'evt-6', date: '2026-10-12', category: 'Remise', title: 'Dépôt des sujets de mémoire L2 / M1', timeLabel: 'Avant 16h00', location: 'Secrétariat de faculté' },
  { id: 'evt-7', date: '2026-10-30', category: 'Remise', title: 'Échéance des frais de Dépôt Mémoire', timeLabel: 'Toute la journée', location: 'Rawbank / Mobile Money (simulation)' },
  { id: 'evt-8', date: '2026-11-15', category: 'Inscription', title: "Échéance de l'acompte académique", timeLabel: 'Toute la journée', location: 'Rawbank / Equity BCDC (simulation)' },
  { id: 'evt-9', date: '2026-12-23', category: 'Congé', title: 'Début des congés de Noël & Nouvel An', timeLabel: 'Toute la journée', location: 'Calendrier académique' },
  { id: 'evt-10', date: '2027-01-11', category: 'Examen', title: 'Début des examens du Semestre 1', timeLabel: '08h00', location: 'Tous les auditoires' },
  { id: 'evt-11', date: '2027-01-20', category: 'Remise', title: 'Échéance du solde académique S1', timeLabel: 'Toute la journée', location: 'Service de la comptabilité' },
  { id: 'evt-12', date: '2027-02-08', category: 'Cours', title: 'Reprise des cours — Semestre 2', timeLabel: '08h00', location: 'Campus HEC-KIN' }
];
export function money(amount: number, currency: Currency): string {
  return `${amount.toLocaleString('fr-FR')} ${currency === 'USD' ? '$' : 'Fc'}`;
}
export function initials(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return p.length > 1 ? `${p[0][0]}${p[p.length - 1][0]}`.toUpperCase() : (p[0] || 'ET').slice(0, 2).toUpperCase();
}
export function makeRef(prefix = 'DEMO'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () => Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${prefix}-${part()}-${part()}`;
}
