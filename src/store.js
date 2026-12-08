import React, { createContext, useContext, useState, useCallback } from 'react';
import { initialTank } from './data';

const Ctx = createContext(null);
const CAPACITY = 14.5; // tuned so the 9 starting items read as 62% full, as in the sketches

export function TankProvider({ children }) {
  const [items, setItems] = useState(initialTank);
  const [photosOn, setPhotosOn] = useState(true);

  const addItem = useCallback((text, source = 'saved from Coach · now', kind = 'saved') => {
    if (items.some((i) => i.text.toLowerCase() === text.toLowerCase())) return false;
    setItems((prev) => [{ id: Date.now(), text, source, kind }, ...prev]);
    return true;
  }, [items]);
  const removeByText = useCallback((text) => setItems((prev) => prev.filter((i) => i.text !== text)), []);
  const removeItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clearAll = useCallback(() => setItems([]), []);
  const reset = useCallback(() => setItems(initialTank), []);

  const visible = photosOn ? items : items.filter((i) => i.kind !== 'photo');
  const pct = Math.min(1, visible.length / CAPACITY);
  return (
    <Ctx.Provider value={{ items: visible, pct, addItem, removeByText, removeItem, clearAll, reset, photosOn, setPhotosOn }}>
      {children}
    </Ctx.Provider>
  );
}
export const useTank = () => useContext(Ctx);
