# 🏏 Cricket Auction Live Data Sync
 
**A real-time cricket auction management system — built for speed, clarity, and live sync across all devices.**
 
🔴 **Live Demo → [live-auction-f5437.web.app](https://live-auction-f5437.web.app)**
 
---
 
## What It Does
 
During a cricket auction, one admin enters player sale data and every person in the room sees the update instantly on their own device — no refresh, no delay, no confusion.
 
This replaces the usual mess of manual tracking, shouting across the room, or updating a spreadsheet while people wait.
 
---
 
## Features
 
- ⚡ **Real-time sync** — Firestore `onSnapshot` pushes changes to all connected devices in under a second
- 🔐 **PIN-protected admin panel** — only the auctioneer can make changes
- 💰 **Live purse tracking** — team budgets update automatically on every sale
- ↩️ **Undo any sale** — full reversal, player returns to pool, purse restored
- 📋 **Sale history** — full log of every transaction
- 🛡️ **Atomic transactions** — no double-selling, no data inconsistency
- 📱 **Works on any device** — phone, tablet, laptop, no app install needed
---
 
## How It Works
 
```
Admin sells a player
        ↓
Firebase Firestore (atomic transaction)
        ↓
All viewers see update instantly
```
 
No backend server. No manual refresh. Firebase handles everything.
 
---
 
## Tech Stack
 
| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Database | Firebase Firestore |
| Hosting | Firebase Hosting |
| Real-time | Firestore `onSnapshot` |
 
---
 
## Screens
 
**Admin Panel** — Sell players, manage teams, view history, undo mistakes
 
**Viewer Panel** — Select a team, watch purse and squad update live
 
---
 
## Local Setup
 
```bash
git clone <your-repo-url>
cd live-auction
npm install
npm run dev
```
 
Add your Firebase config to `src/lib/firebase.js` then visit `http://localhost:5173`
 
---
 
## Collections Created in Firestore

| Collection | Purpose |
|------------|---------|
| `teams` | Team data (name, purse, spent, remaining) |
| `playerPool` | Unsold players available for auction |
| `soldPlayers` | Sold players with team & price info |

---
 
---
 
<div align="center">
Designed & Developed by **Madan Y**
 
*Built from scratch — Firebase · React · Real-time sync*
 
</div>
---
