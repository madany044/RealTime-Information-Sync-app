import { useState } from 'react';

export default function UserPanel({ teams, soldPlayers }) {
  const [selectedTeamId, setSelectedTeamId] = useState('');

  const selectedTeam = teams.find(t => t.id === selectedTeamId);
  const teamPlayers = soldPlayers.filter(p => p.teamId === selectedTeamId);

  const pursePercent = selectedTeam
    ? Math.round((selectedTeam.spent / selectedTeam.totalPurse) * 100)
    : 0;

  return (
    <div className="user-panel">
      <header className="user-header">
        <div className="user-logo">
          <span className="logo-icon">🏏</span>
          <div>
            <div className="logo-title">LIVE AUCTION</div>
            <div className="logo-sub">VIEWER — UPDATES IN REAL TIME</div>
          </div>
        </div>
        <div className="live-badge">
          <span className="live-dot"></span> LIVE
        </div>
      </header>

      <div className="team-selector-wrap">
        <label className="team-selector-label">SELECT YOUR TEAM</label>
        <div className="team-grid">
          {teams.map(t => (
            <button
              key={t.id}
              className={`team-card ${selectedTeamId === t.id ? 'team-card-active' : ''}`}
              onClick={() => setSelectedTeamId(t.id)}
            >
              <div className="team-card-name">{t.name}</div>
              <div className="team-card-remaining">₹{t.remaining}L left</div>
            </button>
          ))}
          {teams.length === 0 && (
            <div className="empty-msg">Waiting for auction to begin...</div>
          )}
        </div>
      </div>

      {selectedTeam && (
        <div className="team-detail">
          <div className="team-name-banner">{selectedTeam.name}</div>

          <div className="purse-cards">
            <div className="purse-card purse-total">
              <div className="purse-label">TOTAL PURSE</div>
              <div className="purse-value">₹{selectedTeam.totalPurse}L</div>
            </div>
            <div className="purse-card purse-spent">
              <div className="purse-label">💸 SPENT</div>
              <div className="purse-value">₹{selectedTeam.spent}L</div>
            </div>
            <div className="purse-card purse-remaining">
              <div className="purse-label">🟢 REMAINING</div>
              <div className="purse-value">₹{selectedTeam.remaining}L</div>
            </div>
          </div>

          <div className="purse-bar-wrap">
            <div className="purse-bar-label">
              <span>SPENT</span>
              <span>{pursePercent}%</span>
            </div>
            <div className="purse-bar-track">
              <div
                className="purse-bar-fill"
                style={{ width: `${Math.min(pursePercent, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="players-section">
            <div className="players-title">
              🧑 SQUAD ({teamPlayers.length} players)
            </div>
            {teamPlayers.length === 0 ? (
              <div className="empty-msg">No players bought yet</div>
            ) : (
              <div className="players-list">
                {teamPlayers.map((p, i) => (
                  <div key={p.id} className="player-row">
                    <div className="player-num">{i + 1}</div>
                    <div className="player-name">{p.name}</div>
                    <div className="player-price">₹{p.price}L</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {!selectedTeamId && teams.length > 0 && (
        <div className="select-prompt">
          👆 Select a team above to see their stats
        </div>
      )}

      {/* All teams overview */}
      <div className="all-teams-section">
        <div className="section-title">ALL TEAMS OVERVIEW</div>
        <div className="overview-table">
          <div className="overview-header">
            <span>TEAM</span>
            <span>TOTAL</span>
            <span>SPENT</span>
            <span>LEFT</span>
            <span>PLAYERS</span>
          </div>
          {teams.map(t => {
            const count = soldPlayers.filter(p => p.teamId === t.id).length;
            return (
              <div
                key={t.id}
                className={`overview-row ${selectedTeamId === t.id ? 'overview-row-active' : ''}`}
                onClick={() => setSelectedTeamId(t.id)}
              >
                <span className="ov-name">{t.name}</span>
                <span>₹{t.totalPurse}L</span>
                <span className="ov-spent">₹{t.spent}L</span>
                <span className={t.remaining < 0 ? 'text-danger' : 'ov-remaining'}>₹{t.remaining}L</span>
                <span className="ov-count">{count}</span>
              </div>
            );
          })}
          {teams.length === 0 && (
            <div className="empty-msg" style={{ padding: '1rem' }}>Waiting for teams...</div>
          )}
        </div>
      </div>
    </div>
  );
}
