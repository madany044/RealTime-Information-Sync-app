import { useState } from 'react';
import { useAuction } from './hooks/useAuction';
import AdminPanel from './components/AdminPanel';
import UserPanel from './components/UserPanel';
import './styles.css';

const ADMIN_PIN = '2024'; // 🔐 Change this to your PIN

export default function App() {
  const [mode, setMode] = useState('user');
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const { teams, playerPool, soldPlayers, loading } = useAuction();

  const handleAdminClick = () => {
    if (pinUnlocked) {
      setMode('admin');
    } else {
      setShowPinModal(true);
      setPinInput('');
      setPinError('');
    }
  };

  const handlePinSubmit = () => {
    if (pinInput === ADMIN_PIN) {
      setPinUnlocked(true);
      setShowPinModal(false);
      setMode('admin');
      setPinError('');
    } else {
      setPinError('Wrong PIN. Try again.');
      setPinInput('');
    }
  };

  const handleLock = () => {
    setPinUnlocked(false);
    setMode('user');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <div className="loading-text">CONNECTING TO AUCTION...</div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* PIN MODAL */}
      {showPinModal && (
        <div className="pin-overlay">
          <div className="pin-modal">
            <div className="pin-icon">🔐</div>
            <div className="pin-title">ADMIN ACCESS</div>
            <div className="pin-sub">Enter PIN to continue</div>
            <input
              className="pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter PIN"
              value={pinInput}
              onChange={e => setPinInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handlePinSubmit()}
              autoFocus
            />
            {pinError && <div className="pin-error">{pinError}</div>}
            <div className="pin-buttons">
              <button className="pin-cancel" onClick={() => setShowPinModal(false)}>
                CANCEL
              </button>
              <button className="pin-confirm" onClick={handlePinSubmit}>
                UNLOCK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE TOGGLE */}
      <div className="mode-toggle-bar">
        <button
          className={`mode-btn ${mode === 'user' ? 'active' : ''}`}
          onClick={() => setMode('user')}
        >
          👥 VIEWER
        </button>
        <button
          className={`mode-btn ${mode === 'admin' ? 'active' : ''}`}
          onClick={handleAdminClick}
        >
          {pinUnlocked ? '🔓 ADMIN' : '🔐 ADMIN'}
        </button>
        {pinUnlocked && (
          <button className="mode-btn lock-btn" onClick={handleLock} title="Lock admin">
            🔒 LOCK
          </button>
        )}
      </div>

      {mode === 'admin' && pinUnlocked
        ? <AdminPanel teams={teams} playerPool={playerPool} soldPlayers={soldPlayers} />
        : <UserPanel teams={teams} soldPlayers={soldPlayers} />
      }
    </div>
  );
}