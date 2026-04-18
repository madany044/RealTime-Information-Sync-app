import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// ─── TEAMS ───────────────────────────────────────────────────

export function subscribeToTeams(callback) {
  const q = query(collection(db, 'teams'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    const teams = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(teams);
  });
}

export async function addTeam({ name, totalPurse }) {
  const ref = doc(collection(db, 'teams'));
  await setDoc(ref, {
    name,
    totalPurse: Number(totalPurse),
    spent: 0,
    remaining: Number(totalPurse),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteTeam(teamId) {
  await deleteDoc(doc(db, 'teams', teamId));
}

// ─── PLAYERS (POOL — unsold) ──────────────────────────────────

export function subscribeToPlayerPool(callback) {
  const q = query(collection(db, 'playerPool'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    const players = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(players);
  });
}

export async function addPlayerToPool(name) {
  const ref = doc(collection(db, 'playerPool'));
  await setDoc(ref, { name, createdAt: serverTimestamp() });
  return ref.id;
}

export async function deletePlayerFromPool(playerId) {
  await deleteDoc(doc(db, 'playerPool', playerId));
}

// ─── SOLD PLAYERS ────────────────────────────────────────────

export function subscribeToSoldPlayers(callback) {
  const q = query(collection(db, 'soldPlayers'), orderBy('soldAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const players = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(players);
  });
}

// ─── SELL A PLAYER (atomic transaction) ──────────────────────
// Moves player from pool → soldPlayers and updates team purse

export async function sellPlayer({ poolPlayerId, playerName, teamId, teamName, price }) {
  const priceNum = Number(price);
  if (!priceNum || priceNum <= 0) throw new Error('Price must be a positive number');

  const teamRef = doc(db, 'teams', teamId);
  const poolRef = doc(db, 'playerPool', poolPlayerId);
  const soldRef = doc(collection(db, 'soldPlayers'));

  await runTransaction(db, async (tx) => {
    const teamSnap = await tx.get(teamRef);
    if (!teamSnap.exists()) throw new Error('Team not found');

    const team = teamSnap.data();
    const newSpent = (team.spent || 0) + priceNum;
    const newRemaining = team.totalPurse - newSpent;

    if (newRemaining < 0) throw new Error(`Not enough purse! Remaining: ₹${team.remaining}L`);

    // Update team
    tx.update(teamRef, { spent: newSpent, remaining: newRemaining });

    // Remove from pool
    tx.delete(poolRef);

    // Add to sold
    tx.set(soldRef, {
      name: playerName,
      teamId,
      teamName,
      price: priceNum,
      soldAt: serverTimestamp(),
    });
  });
}

// ─── UNDO LAST SALE ──────────────────────────────────────────

export async function undoSale(soldPlayer) {
  const teamRef = doc(db, 'teams', soldPlayer.teamId);
  const soldRef = doc(db, 'soldPlayers', soldPlayer.id);
  const poolRef = doc(collection(db, 'playerPool'));

  await runTransaction(db, async (tx) => {
    const teamSnap = await tx.get(teamRef);
    if (!teamSnap.exists()) throw new Error('Team not found');

    const team = teamSnap.data();
    const newSpent = Math.max(0, (team.spent || 0) - soldPlayer.price);
    const newRemaining = team.totalPurse - newSpent;

    tx.update(teamRef, { spent: newSpent, remaining: newRemaining });
    tx.delete(soldRef);
    tx.set(poolRef, { name: soldPlayer.name, createdAt: serverTimestamp() });
  });
}

// ─── RESET EVERYTHING ────────────────────────────────────────

export async function resetAuction() {
  // Get all sold players and restore them to pool, reset team purse
  const soldSnap = await getDocs(collection(db, 'soldPlayers'));
  const teamsSnap = await getDocs(collection(db, 'teams'));

  const batch = [];

  soldSnap.docs.forEach((d) => {
    batch.push(deleteDoc(doc(db, 'soldPlayers', d.id)));
    batch.push(
      setDoc(doc(collection(db, 'playerPool')), {
        name: d.data().name,
        createdAt: serverTimestamp(),
      })
    );
  });

  teamsSnap.docs.forEach((d) => {
    const team = d.data();
    batch.push(
      updateDoc(doc(db, 'teams', d.id), {
        spent: 0,
        remaining: team.totalPurse,
      })
    );
  });

  await Promise.all(batch);
}
