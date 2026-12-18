import React, { createContext, useContext, useState, useCallback } from 'react';
import { initialTank } from './data';

const Ctx = createContext(null);
const CAPACITY = 14.5; // tuned so the 9 starting items read as 62% full, as in the sketches

export function TankProvider({ children }) {
  const [items, setItems] = useState(initialTank);
  const [contributions, setContributions] = useState({ expressions: true, difficulties: true, photos: false });
  const [priorities, setPriorities] = useState([]);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  const addItem = useCallback((text, source = 'saved from Coach · now', kind = 'saved', note = '') => {
    if (kind === 'saved' && !contributions.expressions) return false;
    if (kind === 'difficult' && !contributions.difficulties) return false;
    if (kind === 'photo' && !contributions.photos) return false;
    if (kind !== 'difficult' && items.some((item) => item.text.toLowerCase() === text.toLowerCase())) return false;
    setItems((previous) => [{
      id: `${Date.now()}-${Math.random()}`,
      text,
      source,
      kind,
      note: note.trim(),
      createdAt: Date.now(),
    }, ...previous]);
    return true;
  }, [contributions, items]);
  const removeByText = useCallback((text) => setItems((prev) => prev.filter((i) => i.text !== text)), []);
  const removeItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clearAll = useCallback(() => setItems([]), []);
  const reset = useCallback(() => setItems(initialTank), []);

  const pct = Math.min(1, items.length / CAPACITY);
  return (
    <Ctx.Provider value={{
      items,
      pct,
      addItem,
      removeByText,
      removeItem,
      clearAll,
      reset,
      contributions,
      setContributions,
      priorities,
      setPriorities,
      onboardingComplete,
      setOnboardingComplete,
    }}>
      {children}
    </Ctx.Provider>
  );
}
export const useTank = () => useContext(Ctx);
