import { useState } from 'react';
import { addTeam, addPlayerToPool, sellPlayer, undoSale, deleteTeam, deletePlayerFromPool, resetAuction } from '../lib/db';

export default function AdminPanel({ teams, playerPool, soldPlayers }) {
  // — Sell form state
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [price, setPrice] = useState('');
  const [selling, setSelling] = useState(false);
  const [sellError, setSellError] = useState('');

  // — Add team state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamPurse, setNewTeamPurse] = useState('');

  // — Add player state
  const [newPlayerName, setNewPlayerName] = useState('');

  // — Tab state
  const [tab, setTab] = useState('sell'); // sell | setup | history

  const [statusMsg, setStatusMsg] = useState('');

  const flash = (msg, isErr = false) => {
    setStatusMsg({ text: msg, err: isErr });
    setTimeout(() => setStatusMsg(''), 3000);
  };

  // ── SELL ────────────────────────────────────────────────────
  const handleSell = async () => {
    if (!selectedTeam || !selectedPlayer || !price) {
      setSellError('Fill all fields'); return;
    }
    const team = teams.find(t => t.id === selectedTeam);
    const player = playerPool.find(p => p.id === selectedPlayer);
    if (!team || !player) { setSellError('Invalid selection'); return; }

    setSelling(true); setSellError('');
    try {
      await sellPlayer({
        poolPlayerId: player.id,
        playerName: player.name,
        teamId: team.id,
        teamName: team.name,
        price: Number(price),
      });
      setSelectedPlayer('');
      setPrice('');
      flash(`✅ ${player.name} → ${team.name} for ₹${price}L`);
    } catch (e) {
      setSellError(e.message);
    } finally {
      setSelling(false);
    }
  };

  // ── ADD TEAM ─────────────────────────────────────────────────
  const handleAddTeam = async () => {
    if (!newTeamName.trim() || !newTeamPurse) return;
    try {
      await addTeam({ name: newTeamName.trim(), totalPurse: Number(newTeamPurse) });
      setNewTeamName(''); setNewTeamPurse('');
      flash(`✅ Team "${newTeamName}" added`);
    } catch (e) { flash(e.message, true); }
  };

  // ── ADD PLAYER ───────────────────────────────────────────────
  const handleAddPlayer = async () => {
    if (!newPlayerName.trim()) return;
    try {
      await addPlayerToPool(newPlayerName.trim());
      setNewPlayerName('');
      flash(`✅ Player "${newPlayerName}" added to pool`);
    } catch (e) { flash(e.message, true); }
  };

  // ── UNDO ─────────────────────────────────────────────────────
  const handleUndo = async (sp) => {
    if (!window.confirm(`Undo: ${sp.name} from ${sp.teamName}?`)) return;
    try {
      await undoSale(sp);
      flash(`↩️ Undid ${sp.name}'s sale`);
    } catch (e) { flash(e.message, true); }
  };

  // ── RESET ─────────────────────────────────────────────────────
  const handleReset = async () => {
    if (!window.confirm('RESET all auction data? This moves all sold players back to pool and resets team budgets.')) return;
    try {
      await resetAuction();
      flash('🔄 Auction reset complete');
    } catch (e) { flash(e.message, true); }
  };

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <div className="admin-logo">
          <span className="logo-icon">🏏</span>
          <div>
            <div className="logo-title">AUCTION CONTROL</div>
            <div className="logo-sub">ADMIN PANEL</div>
          </div>
        </div>
        <div className="admin-stats">
          <div className="stat-pill">
            <span>{teams.length}</span> TEAMS
          </div>
          <div className="stat-pill">
            <span>{playerPool.length}</span> IN POOL
          </div>
          <div className="stat-pill accent">
            <span>{soldPlayers.length}</span> SOLD
          </div>
        </div>
      </header>

      {statusMsg && (
        <div className={`status-toast ${statusMsg.err ? 'err' : 'ok'}`}>
          {statusMsg.text}
        </div>
      )}

      <div className="tab-bar">
        {['sell', 'setup', 'history'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'sell' && '⚡ SELL'}
            {t === 'setup' && '⚙️ SETUP'}
            {t === 'history' && '📋 HISTORY'}
          </button>
        ))}
      </div>

      {/* ── SELL TAB ── */}
      {tab === 'sell' && (
        <div className="tab-content">
          <div className="sell-form">
            <div className="form-title">SELL A PLAYER</div>

            <div className="form-group">
              <label>SELECT TEAM</label>
              <select value={selectedTeam} onChange={e => setSelectedTeam(e.target.value)}>
                <option value="">— Choose team —</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} (₹{t.remaining}L left)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>SELECT PLAYER</label>
              <select value={selectedPlayer} onChange={e => setSelectedPlayer(e.target.value)}>
                <option value="">— Choose player —</option>
                {playerPool.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>PRICE (in Lakhs ₹)</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 50"
                value={price}
                onChange={e => setPrice(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSell()}
              />
            </div>

            {sellError && <div className="form-error">{sellError}</div>}

            <button className="sell-btn" onClick={handleSell} disabled={selling}>
              {selling ? 'SELLING...' : '⚡ CONFIRM SALE'}
            </button>
          </div>

          {/* Quick preview */}
          {selectedTeam && selectedPlayer && price && (() => {
            const t = teams.find(x => x.id === selectedTeam);
            const p = playerPool.find(x => x.id === selectedPlayer);
            if (!t || !p) return null;
            const afterRemaining = t.remaining - Number(price);
            return (
              <div className={`preview-card ${afterRemaining < 0 ? 'preview-danger' : ''}`}>
                <div className="preview-label">PREVIEW</div>
                <div className="preview-row">
                  <span>Player</span><strong>{p.name}</strong>
                </div>
                <div className="preview-row">
                  <span>Team</span><strong>{t.name}</strong>
                </div>
                <div className="preview-row">
                  <span>Price</span><strong>₹{price}L</strong>
                </div>
                <div className="preview-row">
                  <span>Remaining after</span>
                  <strong className={afterRemaining < 0 ? 'text-danger' : 'text-ok'}>
                    ₹{afterRemaining}L
                  </strong>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ── SETUP TAB ── */}
      {tab === 'setup' && (
        <div className="tab-content">
          <div className="setup-grid">
            <div className="setup-section">
              <div className="form-title">ADD TEAM</div>
              <div className="form-group">
                <label>TEAM NAME</label>
                <input
                  type="text" placeholder="e.g. Mumbai Indians"
                  value={newTeamName} onChange={e => setNewTeamName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>TOTAL PURSE (Lakhs ₹)</label>
                <input
                  type="number" min="1" placeholder="e.g. 900"
                  value={newTeamPurse} onChange={e => setNewTeamPurse(e.target.value)}
                />
              </div>
              <button className="action-btn" onClick={handleAddTeam}>+ ADD TEAM</button>

              <div className="list-section">
                <div className="list-label">EXISTING TEAMS</div>
                {teams.map(t => (
                  <div key={t.id} className="list-item">
                    <span>{t.name}</span>
                    <div className="list-item-right">
                      <small>₹{t.totalPurse}L</small>
                      <button className="del-btn" onClick={() => deleteTeam(t.id)}>✕</button>
                    </div>
                  </div>
                ))}
                {teams.length === 0 && <div className="empty-msg">No teams yet</div>}
              </div>
            </div>

            <div className="setup-section">
              <div className="form-title">ADD PLAYER TO POOL</div>
              <div className="form-group">
                <label>PLAYER NAME</label>
                <input
                  type="text" placeholder="e.g. Virat Kohli"
                  value={newPlayerName} onChange={e => setNewPlayerName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddPlayer()}
                />
              </div>
              <button className="action-btn" onClick={handleAddPlayer}>+ ADD PLAYER</button>

              <div className="list-section">
                <div className="list-label">PLAYER POOL ({playerPool.length})</div>
                <div className="player-pool-list">
                  {playerPool.map(p => (
                    <div key={p.id} className="list-item">
                      <span>{p.name}</span>
                      <button className="del-btn" onClick={() => deletePlayerFromPool(p.id)}>✕</button>
                    </div>
                  ))}
                  {playerPool.length === 0 && <div className="empty-msg">Pool is empty</div>}
                </div>
              </div>
            </div>
          </div>

          <div className="danger-zone">
            <div className="form-title danger-title">⚠️ DANGER ZONE</div>
            <p>This will undo all sales, restore players to pool, and reset all team budgets.</p>
            <button className="reset-btn" onClick={handleReset}>🔄 RESET ENTIRE AUCTION</button>
          </div>
        </div>
      )}

      {/* ── HISTORY TAB ── */}
      {tab === 'history' && (
        <div className="tab-content">
          <div className="form-title">SALE HISTORY ({soldPlayers.length} sold)</div>
          <div className="history-list">
            {soldPlayers.length === 0 && <div className="empty-msg">No sales yet</div>}
            {soldPlayers.map((sp, i) => (
              <div key={sp.id} className="history-item">
                <div className="history-num">#{soldPlayers.length - i}</div>
                <div className="history-info">
                  <div className="history-player">{sp.name}</div>
                  <div className="history-meta">{sp.teamName}</div>
                </div>
                <div className="history-price">₹{sp.price}L</div>
                <button className="undo-btn" onClick={() => handleUndo(sp)} title="Undo this sale">
                  ↩
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
