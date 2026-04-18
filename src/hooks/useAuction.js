import { useState, useEffect } from 'react';
import { subscribeToTeams, subscribeToPlayerPool, subscribeToSoldPlayers } from '../lib/db';

export function useAuction() {
  const [teams, setTeams] = useState([]);
  const [playerPool, setPlayerPool] = useState([]);
  const [soldPlayers, setSoldPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let loaded = 0;
    const check = () => { loaded++; if (loaded >= 3) setLoading(false); };

    const unsubTeams = subscribeToTeams((data) => { setTeams(data); check(); });
    const unsubPool = subscribeToPlayerPool((data) => { setPlayerPool(data); check(); });
    const unsubSold = subscribeToSoldPlayers((data) => { setSoldPlayers(data); check(); });

    return () => { unsubTeams(); unsubPool(); unsubSold(); };
  }, []);

  return { teams, playerPool, soldPlayers, loading };
}
