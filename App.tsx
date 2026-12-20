import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView,
  ScrollView, StatusBar, StyleSheet, Switch, Text, TextInput, View, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import QRCode from 'react-native-qrcode-svg';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import {
  ACADEMIC_YEAR, EVENTS, FACULTIES, FILIERES, INITIAL_ACTIVITIES,
  INITIAL_FEES, INITIAL_PROFILE, OPERATORS, Fee, Profile, Screen,
  initials, makeRef, money
} from './src/data';

type DemoState = {
  profile: Profile; fees: Fee[]; activities: typeof INITIAL_ACTIVITIES;
  darkMode: boolean; notificationsEnabled: boolean;
};
const STORE_KEY = 'hec-kin-native-demo-v1';
const DEFAULT_STATE: DemoState = {
  profile: INITIAL_PROFILE, fees: INITIAL_FEES, activities: INITIAL_ACTIVITIES,
  darkMode: false, notificationsEnabled: true
};

const C = {
  blue: '#073B83', blue2: '#0D55B5', gold: '#E6B94A', green: '#16845B',
  red: '#B54747', amber: '#FFF0C2', ink: '#182337', muted: '#69778C',
  line: '#E3E8EF', white: '#FFFFFF', canvas: '#F3F6FA', navy: '#111D30',
  darkCard: '#1B2A40', darkLine: '#30415A', darkMuted: '#A9B6C8'
};

export default function App() {
  const [data, setData] = useState<DemoState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<Screen>('accueil');
  const [selectedFeeId, setSelectedFeeId] = useState<string | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [operator, setOperator] = useState(OPERATORS[0]);
  const [phone, setPhone] = useState(INITIAL_PROFILE.phone);
  const [faculty, setFaculty] = useState(FACULTIES[1]);
  const [filiere, setFiliere] = useState('Informatique de Gestion');
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(INITIAL_PROFILE.fullName);
  const [draftPhone, setDraftPhone] = useState(INITIAL_PROFILE.phone);
  const [draftPromotion, setDraftPromotion] = useState(INITIAL_PROFILE.promotion);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORE_KEY).then(raw => {
      if (!mounted) return;
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Partial<DemoState>;
          setData({
            profile: { ...INITIAL_PROFILE, ...(parsed.profile || {}) },
            fees: Array.isArray(parsed.fees) ? parsed.fees : INITIAL_FEES,
            activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
            darkMode: !!parsed.darkMode,
            notificationsEnabled: parsed.notificationsEnabled !== false
          });
        } catch { setData(DEFAULT_STATE); }
      }
      setReady(true);
    }).catch(() => setReady(true));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORE_KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data, ready]);

  const dark = data.darkMode;
  const theme = useMemo(() => ({
    bg: dark ? C.navy : C.canvas,
    card: dark ? C.darkCard : C.white,
    text: dark ? '#F3F6FB' : C.ink,
    muted: dark ? C.darkMuted : C.muted,
    line: dark ? C.darkLine : C.line,
    soft: dark ? '#243650' : '#EAF0F8'
  }), [dark]);
  const pendingFees = data.fees.filter(f => f.status === 'pending');
  const paidFees = data.fees.filter(f => f.status === 'paid');
  const selectedFee = data.fees.find(f => f.id === selectedFeeId) || pendingFees[0] || data.fees[0];
  const usdPaid = 115 + data.fees.filter(f => f.status === 'paid' && f.currency === 'USD' && !['fee-enrolement-s1', 'fee-reinscription-26'].includes(f.id)).reduce((s, f) => s + f.amount, 0);
  const cdfPaid = 15000 + data.fees.filter(f => f.status === 'paid' && f.currency === 'CDF').reduce((s, f) => s + f.amount, 0);

  const go = (next: Screen) => setScreen(next);
  const openFee = (fee: Fee) => { setSelectedFeeId(fee.id); setScreen('bon'); };
  const createRegistration = () => {
    const existing = data.fees.find(f => f.category === 'inscription' && f.status === 'pending' && f.motif.includes(filiere));
    const fee: Fee = existing || {
      id: `demo-ins-${Date.now()}`, motif: `Réinscription (${filiere})`, amount: 10,
      currency: 'USD', amountWords: 'dix dollars américains', ref: makeRef('INS-DEMO'),
      status: 'pending', category: 'inscription', dueLabel: 'Date indicative · à confirmer par HEC-KIN'
    };
    setData(prev => ({ ...prev, profile: { ...prev.profile, faculty, filiere }, fees: existing ? prev.fees : [fee, ...prev.fees] }));
    setSelectedFeeId(fee.id);
    setRegistrationOpen(false);
    setScreen('bon');
  };
  const saveProfile = () => {
    const name = draftName.trim() || data.profile.fullName;
    setData(prev => ({ ...prev, profile: { ...prev.profile, fullName: name, initials: initials(name), phone: draftPhone.trim(), promotion: draftPromotion.trim() || prev.profile.promotion } }));
    setEditingProfile(false);
    Alert.alert('Profil mis à jour', 'Modifications enregistrées localement sur cet appareil de démonstration.');
  };
  const simulatePayment = () => {
    if (!selectedFee || phone.replace(/\D/g, '').length < 9) {
      Alert.alert('Numéro invalide', 'Saisissez un numéro de démonstration valide.');
      return;
    }
    setPaymentOpen(false);
    Alert.alert('Simulation terminée', `Parcours ${operator} simulé. Aucun paiement réel n’a été envoyé. Le frais reste EN ATTENTE et aucun reçu bancaire n’a été créé.`);
  };
  const resetDemo = () => Alert.alert('Réinitialiser la démonstration ?', 'Les modifications locales seront remplacées par les données fictives initiales.', [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Réinitialiser', style: 'destructive', onPress: () => { setData(DEFAULT_STATE); setScreen('accueil'); setSelectedFeeId(null); } }
  ]);

  const pageTitle = screen === 'accueil' ? 'Accueil' : screen === 'frais' ? 'Mes frais' : screen === 'calendrier' ? 'Calendrier' : screen === 'profil' ? 'Mon profil' : screen === 'bon' ? 'Bon de démonstration' : 'Réinscription';

  if (!ready) return <SafeAreaView style={[styles.loading, { backgroundColor: theme.bg }]}><Text style={[styles.brand, { color: theme.text }]}>HEC-KIN</Text><Text style={{ color: theme.muted }}>Chargement de la démonstration…</Text></SafeAreaView>;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <View style={styles.demoBanner}><Text style={styles.demoBannerText}>MODE DÉMONSTRATION · DONNÉES FICTIVES · AUCUN PAIEMENT RÉEL</Text></View>
      <View style={styles.topBar}>
        <View style={styles.brandRow}><Image source={require("./assets/icon.png")} style={styles.logoImage} resizeMode="contain" /><View><Text style={[styles.brand, { color: theme.text }]}>HEC-KIN Mobile</Text><Text style={[styles.small, { color: theme.muted }]}>Espace étudiant · {ACADEMIC_YEAR}</Text></View></View>
        <View style={styles.avatar}><Text style={styles.avatarText}>{data.profile.initials}</Text></View>
      </View>
      <View style={styles.pageHeading}><Text style={[styles.heading, { color: theme.text }]}>{pageTitle}</Text><Text style={[styles.small, { color: theme.muted }]}>Présentation fonctionnelle à valider par HEC-KIN</Text></View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {screen === 'accueil' && <>
          <View style={[styles.hero, { backgroundColor: C.blue }]}>
            <Text style={styles.heroEyebrow}>ESPACE ÉTUDIANT · {ACADEMIC_YEAR}</Text>
            <Text style={styles.heroName}>Bonjour, {data.profile.fullName}</Text>
            <Text style={styles.heroSub}>{data.profile.promotion} · {data.profile.filiere}</Text>
            <View style={styles.heroDivider} />
            <View style={styles.heroStats}><View><Text style={styles.heroStatLabel}>Frais en attente</Text><Text style={styles.heroStatValue}>{pendingFees.length}</Text></View><View><Text style={styles.heroStatLabel}>Exemples réglés</Text><Text style={styles.heroStatValue}>{paidFees.length}</Text></View><View><Text style={styles.heroStatLabel}>Matricule</Text><Text style={styles.heroStatValueSmall}>{data.profile.matricule}</Text></View></View>
          </View>
          <SectionTitle title="Aperçu des frais" theme={theme} />
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <MoneyProgress label="USD · Frais académiques" paid={Math.min(300, usdPaid)} total={300} currency="USD" theme={theme} />
            <View style={[styles.separator, { backgroundColor: theme.line }]} />
            <MoneyProgress label="CDF · Autres frais" paid={Math.min(60000, cdfPaid)} total={60000} currency="CDF" theme={theme} />
            <Text style={[styles.micro, { color: theme.muted }]}>Montants d’illustration uniquement — à confirmer officiellement par HEC-KIN.</Text>
          </View>
          <SectionTitle title="Actions rapides" theme={theme} />
          <View style={styles.quickGrid}>
            <QuickAction label="Consulter les frais" icon="wallet" onPress={() => go('frais')} theme={theme} />
            <QuickAction label="Réinscription" icon="add" onPress={() => setRegistrationOpen(true)} theme={theme} />
            <QuickAction label="Calendrier" icon="calendar" onPress={() => go('calendrier')} theme={theme} />
            <QuickAction label="Mon profil" icon="user" onPress={() => go('profil')} theme={theme} />
          </View>
          <SectionTitle title="Activité récente (fictive)" theme={theme} />
          {data.activities.map(a => <View key={a.id} style={[styles.listCard, { backgroundColor: theme.card, borderColor: theme.line }]}><View style={styles.activityIcon}><Text style={{ color: C.blue, fontSize: 19 }}>↗</Text></View><View style={{ flex: 1 }}><Text style={[styles.itemTitle, { color: theme.text }]}>{a.title}</Text><Text style={[styles.small, { color: theme.muted }]}>{a.subtitle} · {a.dateLabel}</Text></View><Text style={[styles.amount, { color: theme.text }]}>{money(a.amount, a.currency)}</Text></View>)}
        </>}

        {screen === 'frais' && <>
          <View style={[styles.notice, { backgroundColor: dark ? '#453B21' : '#FFF4D6', borderColor: '#E9C76A' }]}><Text style={styles.noticeTitle}>État illustratif des frais</Text><Text style={styles.noticeText}>Les statuts affichés sont des exemples fictifs. Ils ne sont reliés ni à la comptabilité ni à un opérateur de paiement.</Text></View>
          <View style={styles.rowBetween}><SectionTitle title={`En attente (${pendingFees.length})`} theme={theme} /><ActionButton title="＋ Réinscription" onPress={() => setRegistrationOpen(true)} compact /></View>
          {pendingFees.map(f => <FeeCard key={f.id} fee={f} theme={theme} onPress={() => openFee(f)} />)}
          <SectionTitle title={`Exemples réglés (${paidFees.length})`} theme={theme} />
          {paidFees.map(f => <FeeCard key={f.id} fee={f} theme={theme} onPress={() => openFee(f)} />)}
        </>}

        {screen === 'bon' && selectedFee && <>
          <Pressable onPress={() => go('frais')} style={styles.backLink}><Text style={{ color: C.blue, fontWeight: '800' }}>‹ Retour aux frais</Text></Pressable>
          <View style={[styles.voucher, { backgroundColor: theme.card, borderColor: theme.line }]}>
            <View style={styles.voucherStripe} />
            <View style={styles.warningStamp}><Text style={styles.warningStampText}>DOCUMENT DE DÉMONSTRATION — FICTIF — SANS VALEUR BANCAIRE</Text></View>
            <Text style={[styles.centerLabel, { color: theme.muted }]}>HEC-KIN · Référence de démonstration</Text>
            <Text style={styles.reference}>{selectedFee.ref}</Text>
            <View style={[styles.separator, { backgroundColor: theme.line }]} />
            <VoucherLine label="Étudiant" value={data.profile.fullName} theme={theme} />
            <VoucherLine label="Matricule" value={data.profile.matricule} theme={theme} />
            <VoucherLine label="Promotion" value={data.profile.promotion} theme={theme} />
            <VoucherLine label="Motif" value={selectedFee.motif} theme={theme} />
            <View style={[styles.separator, { backgroundColor: theme.line }]} />
            <Text style={[styles.small, { color: theme.muted }]}>Montant indicatif</Text>
            <Text style={styles.voucherAmount}>{money(selectedFee.amount, selectedFee.currency)}</Text>
            <View style={styles.qrWrap}><QRCode value={JSON.stringify({ institution: 'HEC-KIN-DEMO', ref: selectedFee.ref, matricule: data.profile.matricule, amount: selectedFee.amount, currency: selectedFee.currency, demo: true })} size={150} /></View>
            <Text style={[styles.centerLabel, { color: theme.muted }]}>QR de référence fictif · non reconnu par une banque · aucune transaction</Text>
            <View style={[styles.statusPill, { backgroundColor: selectedFee.status === 'paid' ? '#E0F3EA' : '#FFF0C2' }]}><Text style={{ color: selectedFee.status === 'paid' ? '#176342' : '#795400', fontWeight: '800' }}>{selectedFee.status === 'paid' ? 'EXEMPLE DE STATUT RÉGLÉ' : 'STATUT : EN ATTENTE'}</Text></View>
          </View>
          {selectedFee.status === 'pending' && <ActionButton title="Tester le parcours Mobile Money" onPress={() => { setPhone(data.profile.phone); setPaymentOpen(true); }} />}
          <Text style={[styles.micro, { color: theme.muted, textAlign: 'center' }]}>Cette fiche ne constitue pas une preuve de paiement ni un document bancaire officiel.</Text>
        </>}

        {screen === 'calendrier' && <>
          <View style={[styles.notice, { backgroundColor: theme.soft, borderColor: theme.line }]}><Text style={[styles.noticeTitle, { color: theme.text }]}>Calendrier académique illustratif</Text><Text style={[styles.noticeText, { color: theme.muted }]}>Les dates ci-dessous proviennent du contenu de démonstration et doivent être confirmées par l’administration.</Text></View>
          {EVENTS.map((event, index) => <View key={event.id} style={[styles.eventCard, { backgroundColor: theme.card, borderColor: theme.line }]}><View style={styles.dateBox}><Text style={styles.dateDay}>{event.date.slice(8, 10)}</Text><Text style={styles.dateMonth}>{monthShort(event.date)}</Text></View><View style={{ flex: 1 }}><Text style={[styles.eventCategory, { color: C.blue }]}>{event.category.toUpperCase()} · {event.timeLabel}</Text><Text style={[styles.itemTitle, { color: theme.text }]}>{event.title}</Text><Text style={[styles.small, { color: theme.muted }]}>{event.location}</Text></View></View>)}
        </>}

        {screen === 'profil' && <>
          <View style={[styles.profileHero, { backgroundColor: theme.card, borderColor: theme.line }]}><View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>{data.profile.initials}</Text></View><Text style={[styles.profileName, { color: theme.text }]}>{data.profile.fullName}</Text><Text style={[styles.small, { color: theme.muted }]}>{data.profile.promotion} · {data.profile.matricule}</Text><Text style={[styles.small, { color: theme.muted, textAlign: 'center' }]}>{data.profile.filiere}</Text><ActionButton title={editingProfile ? 'Annuler la modification' : 'Modifier le profil'} onPress={() => { setEditingProfile(!editingProfile); setDraftName(data.profile.fullName); setDraftPhone(data.profile.phone); setDraftPromotion(data.profile.promotion); }} secondary /></View>
          {editingProfile && <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }]}><Field label="Nom complet" value={draftName} onChangeText={setDraftName} theme={theme} /><Field label="Téléphone" value={draftPhone} onChangeText={setDraftPhone} theme={theme} /><Field label="Promotion" value={draftPromotion} onChangeText={setDraftPromotion} theme={theme} /><ActionButton title="Enregistrer les modifications" onPress={saveProfile} /></View>}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }]}><InfoLine label="Faculté" value={data.profile.faculty} theme={theme} /><InfoLine label="Filière" value={data.profile.filiere} theme={theme} /><InfoLine label="E-mail" value={data.profile.email} theme={theme} /><InfoLine label="Téléphone" value={data.profile.phone} theme={theme} /><InfoLine label="Matricule" value={data.profile.matricule} theme={theme} /></View>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.line }]}><View style={styles.rowBetween}><Text style={[styles.itemTitle, { color: theme.text }]}>Mode sombre</Text><Switch value={dark} onValueChange={v => setData(p => ({ ...p, darkMode: v }))} trackColor={{ true: C.blue }} /></View><View style={[styles.separator, { backgroundColor: theme.line }]} /><View style={styles.rowBetween}><Text style={[styles.itemTitle, { color: theme.text }]}>Notifications (préférence locale)</Text><Switch value={data.notificationsEnabled} onValueChange={v => setData(p => ({ ...p, notificationsEnabled: v }))} trackColor={{ true: C.blue }} /></View></View>
          <ActionButton title="Réinitialiser les données de démonstration" onPress={resetDemo} danger />
          <Text style={[styles.micro, { color: theme.muted, textAlign: 'center' }]}>Aucun compte institutionnel ni service réel n’est connecté dans cette version.</Text>
        </>}
      </ScrollView>

      {screen !== 'bon' && <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.line }]}>
        <Tab label="Accueil" icon="home" active={screen === 'accueil'} onPress={() => go('accueil')} />
        <Tab label="Frais" icon="wallet" active={screen === 'frais'} onPress={() => go('frais')} badge={pendingFees.length} />
        <Tab label="Calendrier" icon="calendar" active={screen === 'calendrier'} onPress={() => go('calendrier')} />
        <Tab label="Profil" icon="user" active={screen === 'profil'} onPress={() => go('profil')} />
      </View>}

      <Modal visible={paymentOpen} transparent animationType="slide" onRequestClose={() => setPaymentOpen(false)}>
        <View style={styles.modalShade}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.modalCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Simulation Mobile Money</Text>
          <Text style={[styles.small, { color: theme.muted }]}>Aucun opérateur n’est contacté. Cette étape illustre uniquement l’écran qui pourrait précéder une intégration officielle.</Text>
          <Text style={[styles.fieldLabel, { color: theme.text }]}>Opérateur</Text>
          <View style={styles.operatorGrid}>{OPERATORS.map(o => <Pressable key={o} onPress={() => setOperator(o)} style={[styles.operator, { borderColor: operator === o ? C.blue : theme.line, backgroundColor: operator === o ? theme.soft : theme.card }]}><Text style={{ color: theme.text, fontWeight: '700', fontSize: 12 }}>{o}</Text></Pressable>)}</View>
          <Field label="Numéro de téléphone" value={phone} onChangeText={setPhone} theme={theme} keyboardType="phone-pad" />
          <View style={styles.notice}><Text style={styles.noticeTitle}>Mode démo uniquement</Text><Text style={styles.noticeText}>Ne saisissez pas de code PIN. Aucun débit ne sera effectué et le statut restera « en attente ».</Text></View>
          <ActionButton title="Lancer la simulation" onPress={simulatePayment} />
          <ActionButton title="Annuler" onPress={() => setPaymentOpen(false)} secondary />
        </KeyboardAvoidingView></View>
      </Modal>

      <Modal visible={registrationOpen} transparent animationType="slide" onRequestClose={() => setRegistrationOpen(false)}>
        <View style={styles.modalShade}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.modalCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Réinscription · Démonstration</Text>
          <Text style={[styles.small, { color: theme.muted }]}>Sélectionnez les informations à afficher sur le bon fictif.</Text>
          <Text style={[styles.fieldLabel, { color: theme.text }]}>Faculté</Text>
          {FACULTIES.map(f => <SelectRow key={f} label={f} selected={faculty === f} onPress={() => setFaculty(f)} theme={theme} />)}
          <Text style={[styles.fieldLabel, { color: theme.text }]}>Filière</Text>
          <ScrollView style={{ maxHeight: 170 }} nestedScrollEnabled>{FILIERES.map(f => <SelectRow key={f} label={f} selected={filiere === f} onPress={() => setFiliere(f)} theme={theme} />)}</ScrollView>
          <View style={[styles.rowBetween, { marginVertical: 12 }]}><Text style={[styles.small, { color: theme.muted }]}>Frais fictifs de réinscription</Text><Text style={[styles.amount, { color: theme.text }]}>10 $</Text></View>
          <ActionButton title="Générer le bon de démonstration" onPress={createRegistration} />
          <ActionButton title="Annuler" onPress={() => setRegistrationOpen(false)} secondary />
        </KeyboardAvoidingView></View>
      </Modal>
    </SafeAreaView>
  );
}

function SectionTitle({ title, theme }: any) { return <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>; }
function ActionButton({ title, onPress, secondary, danger, compact }: any) { return <Pressable onPress={onPress} style={({ pressed }) => [styles.actionButton, secondary && styles.secondaryButton, danger && styles.dangerButton, compact && styles.compactButton, pressed && { opacity: 0.82 }]}><Text style={[styles.actionText, secondary && styles.secondaryText, danger && styles.dangerText, compact && styles.compactText]}>{title}</Text></Pressable>; }
function AppIcon({ name, color = C.blue, size = 25 }: { name: string; color?: string; size?: number }) {
  const common = { stroke: color, strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    {name === "wallet" && <><Path {...common} d="M4 7.5h15a2 2 0 0 1 2 2v9H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h13v4" /><Path {...common} d="M3 8h15a2 2 0 0 0 0-4" /><Path {...common} d="M16 12h5v4h-5a2 2 0 0 1 0-4Z" /></>}
    {name === "user" && <><Circle {...common} cx="12" cy="8" r="3.5" /><Path {...common} d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>}
    {name === "calendar" && <><Rect {...common} x="3.5" y="5" width="17" height="16" rx="2" /><Path {...common} d="M7.5 3v4M16.5 3v4M3.5 9.5h17" /><Path {...common} d="M8 13h2m4 0h2M8 17h2" /></>}
    {name === "home" && <><Path {...common} d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></>}
    {name === "add" && <><Circle {...common} cx="12" cy="12" r="9" /><Path {...common} d="M12 8v8M8 12h8" /></>}
  </Svg>;
}
function QuickAction({ label, icon, onPress, theme }: any) { return <Pressable onPress={onPress} style={[styles.quickCard, { backgroundColor: theme.card, borderColor: theme.line }]}><View style={styles.quickIconWrap}><AppIcon name={icon} size={26} /></View><Text style={[styles.quickLabel, { color: theme.text }]}>{label}</Text></Pressable>; }
function MoneyProgress({ label, paid, total, currency, theme }: any) { const percent = Math.round(paid / total * 100); return <View style={{ gap: 8 }}><View style={styles.rowBetween}><Text style={[styles.itemTitle, { color: theme.text }]}>{label}</Text><Text style={[styles.small, { color: theme.muted }]}>{percent}%</Text></View><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${percent}%` }]} /></View><View style={styles.rowBetween}><Text style={[styles.small, { color: theme.muted }]}>Illustration réglée : {money(paid, currency)}</Text><Text style={[styles.small, { color: theme.muted }]}>Total : {money(total, currency)}</Text></View></View>; }
function FeeCard({ fee, theme, onPress }: any) { return <Pressable onPress={onPress} style={[styles.listCard, { backgroundColor: theme.card, borderColor: theme.line }]}><View style={{ flex: 1 }}><Text style={[styles.itemTitle, { color: theme.text }]}>{fee.motif}</Text><Text style={[styles.small, { color: theme.muted }]}>{fee.status === 'pending' ? fee.dueLabel || 'À régler · exemple' : `Exemple fictif · ${fee.channel || 'canal illustratif'}`}</Text><Text style={[styles.micro, { color: theme.muted }]}>Réf. {fee.ref}</Text></View><View style={{ alignItems: 'flex-end', gap: 6 }}><Text style={[styles.amount, { color: theme.text }]}>{money(fee.amount, fee.currency)}</Text><Text style={[styles.statusMini, { color: fee.status === 'paid' ? C.green : '#9B6A00' }]}>{fee.status === 'paid' ? 'EXEMPLE RÉGLÉ' : 'EN ATTENTE'}</Text></View></Pressable>; }
function Field({ label, value, onChangeText, theme, keyboardType }: any) { return <View style={{ gap: 6, marginTop: 12 }}><Text style={[styles.fieldLabel, { color: theme.text }]}>{label}</Text><TextInput value={value} onChangeText={onChangeText} keyboardType={keyboardType || 'default'} autoCapitalize="words" placeholderTextColor={theme.muted} style={[styles.input, { color: theme.text, borderColor: theme.line, backgroundColor: theme.bg }]} /></View>; }
function VoucherLine({ label, value, theme }: any) { return <View style={styles.voucherLine}><Text style={[styles.small, { color: theme.muted }]}>{label}</Text><Text style={[styles.voucherValue, { color: theme.text }]}>{value}</Text></View>; }
function InfoLine({ label, value, theme }: any) { return <View style={[styles.infoLine, { borderBottomColor: theme.line }]}><Text style={[styles.small, { color: theme.muted }]}>{label}</Text><Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text></View>; }
function Tab({ label, icon, active, onPress, badge }: any) { const color = active ? C.blue : "#8995A7"; return <Pressable onPress={onPress} style={styles.tab}><View style={styles.tabIconWrap}><AppIcon name={icon} color={color} size={21} />{!!badge && <View style={styles.tabBadge}><Text style={styles.tabBadgeText}>{badge > 9 ? "9+" : badge}</Text></View>}</View><Text style={[styles.tabLabel, { color, fontWeight: active ? "800" : "600" }]}>{label}</Text></Pressable>; }
function SelectRow({ label, selected, onPress, theme }: any) { return <Pressable onPress={onPress} style={[styles.selectRow, { borderColor: selected ? C.blue : theme.line, backgroundColor: selected ? theme.soft : theme.card }]}><Text style={{ color: theme.text, fontSize: 13, flex: 1 }}>{label}</Text><Text style={{ color: C.blue, fontWeight: '900' }}>{selected ? '✓' : '○'}</Text></Pressable>; }
function monthShort(iso: string) { const m = Number(iso.slice(5, 7)); return ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][m - 1]; }

const styles = StyleSheet.create({
  safe: { flex: 1 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  demoBanner: { backgroundColor: '#FFE3A1', paddingVertical: 7, paddingHorizontal: 10, alignItems: 'center' },
  demoBannerText: { color: '#664700', fontSize: 9, fontWeight: '900', letterSpacing: 0.45 },
  topBar: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, logoImage: { width: 46, height: 46, borderRadius: 12 }, brand: { fontSize: 17, fontWeight: '900' }, small: { fontSize: 11, lineHeight: 16 }, avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#E4ECF8', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: C.blue, fontWeight: '900' },
  pageHeading: { paddingHorizontal: 20, paddingBottom: 12 }, heading: { fontSize: 25, fontWeight: '900', letterSpacing: -0.5 }, scrollContent: { paddingHorizontal: 16, paddingBottom: 26, gap: 12 },
  hero: { borderRadius: 22, padding: 19, marginBottom: 4 }, heroEyebrow: { color: '#C6D9F6', fontSize: 10, fontWeight: '800', letterSpacing: 1 }, heroName: { color: '#fff', fontSize: 24, fontWeight: '900', marginTop: 13 }, heroSub: { color: '#D7E4F7', fontSize: 12, marginTop: 5 }, heroDivider: { height: 1, backgroundColor: '#4773AA', marginVertical: 17 }, heroStats: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, heroStatLabel: { color: '#C6D9F6', fontSize: 9, fontWeight: '700' }, heroStatValue: { color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }, heroStatValueSmall: { color: '#fff', fontSize: 11, fontWeight: '800', marginTop: 7 },
  sectionTitle: { fontSize: 16, fontWeight: '900', marginTop: 12, marginBottom: 1 }, card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 15 }, separator: { height: 1, marginVertical: 3 }, micro: { fontSize: 9, lineHeight: 14 }, rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, itemTitle: { fontSize: 13, fontWeight: '800', lineHeight: 19 }, amount: { fontSize: 13, fontWeight: '900' }, progressTrack: { height: 8, backgroundColor: '#E4EAF2', borderRadius: 10, overflow: 'hidden' }, progressFill: { height: 8, backgroundColor: C.gold, borderRadius: 10 }, quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 }, quickCard: { width: '48%', borderRadius: 16, borderWidth: 1, padding: 14, minHeight: 91, justifyContent: 'space-between' }, quickIconWrap: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#EAF0F8', alignItems: 'center', justifyContent: 'center' }, quickLabel: { fontSize: 12, fontWeight: '800' },
  listCard: { borderRadius: 16, borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 11 }, activityIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#EAF0F8', alignItems: 'center', justifyContent: 'center' }, statusMini: { fontSize: 8, fontWeight: '900' }, notice: { borderRadius: 14, borderWidth: 1, padding: 13, gap: 4 }, noticeTitle: { color: '#765300', fontSize: 12, fontWeight: '900' }, noticeText: { color: '#795F25', fontSize: 10, lineHeight: 15 }, actionButton: { minHeight: 48, borderRadius: 13, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 15, paddingVertical: 12, marginTop: 6 }, actionText: { color: '#fff', fontWeight: '900', fontSize: 13, textAlign: 'center' }, secondaryButton: { backgroundColor: '#EAF0F8' }, secondaryText: { color: C.blue }, dangerButton: { backgroundColor: '#FCE8E8' }, dangerText: { color: C.red }, compactButton: { minHeight: 36, paddingVertical: 8, marginTop: 0 }, compactText: { fontSize: 10 },
  backLink: { paddingVertical: 7 }, voucher: { borderRadius: 20, borderWidth: 1, overflow: 'hidden', paddingBottom: 17, gap: 12 }, voucherStripe: { height: 7, backgroundColor: C.gold }, warningStamp: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#D59A1C', backgroundColor: '#FFF6DF', marginHorizontal: 14, marginTop: 10, borderRadius: 8, padding: 9 }, warningStampText: { color: '#805B0B', textAlign: 'center', fontSize: 9, fontWeight: '900' }, centerLabel: { fontSize: 10, textAlign: 'center', paddingHorizontal: 14 }, reference: { color: C.blue, fontWeight: '900', fontSize: 20, textAlign: 'center', letterSpacing: 1.2 }, voucherLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16 }, voucherValue: { fontSize: 11, fontWeight: '800', textAlign: 'right', flex: 1 }, voucherAmount: { color: C.blue, fontSize: 27, fontWeight: '900', textAlign: 'center' }, qrWrap: { backgroundColor: '#fff', alignSelf: 'center', padding: 12, borderRadius: 13, borderWidth: 1, borderColor: '#E3E8EF' }, statusPill: { alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  eventCard: { borderRadius: 15, borderWidth: 1, padding: 12, flexDirection: 'row', gap: 12, alignItems: 'center' }, dateBox: { width: 55, height: 58, borderRadius: 12, backgroundColor: '#EAF0F8', justifyContent: 'center', alignItems: 'center' }, dateDay: { color: C.blue, fontWeight: '900', fontSize: 22 }, dateMonth: { color: C.blue, fontWeight: '800', fontSize: 9 }, eventCategory: { fontSize: 8, fontWeight: '900', marginBottom: 3 },
  profileHero: { borderRadius: 18, borderWidth: 1, padding: 18, alignItems: 'center', gap: 7 }, profileAvatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', marginBottom: 3 }, profileAvatarText: { color: '#fff', fontSize: 22, fontWeight: '900' }, profileName: { fontSize: 20, fontWeight: '900' }, infoLine: { borderBottomWidth: 1, paddingVertical: 9, gap: 4 }, infoValue: { fontSize: 12, fontWeight: '700' }, fieldLabel: { fontSize: 11, fontWeight: '900' }, input: { borderWidth: 1, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 11, fontSize: 13 },
  tabBar: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 9, paddingBottom: Platform.OS === 'ios' ? 4 : 9, justifyContent: 'space-around' }, tab: { alignItems: 'center', justifyContent: 'center', gap: 3, minWidth: 65 }, tabIconWrap: { width: 27, height: 25, alignItems: 'center', justifyContent: 'center' }, tabBadge: { position: 'absolute', top: -5, right: -9, minWidth: 15, height: 15, borderRadius: 8, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }, tabBadgeText: { color: '#fff', fontSize: 8, fontWeight: '900' }, tabLabel: { fontSize: 9 }, modalShade: { flex: 1, backgroundColor: 'rgba(8,17,31,0.55)', justifyContent: 'flex-end' }, modalCard: { borderTopLeftRadius: 23, borderTopRightRadius: 23, padding: 20, paddingBottom: 30, gap: 8, maxHeight: '90%' }, modalTitle: { fontSize: 20, fontWeight: '900' }, operatorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, operator: { width: '48%', borderWidth: 1, borderRadius: 10, padding: 11, alignItems: 'center' }, selectRow: { borderWidth: 1, borderRadius: 10, padding: 10, flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 }
});
