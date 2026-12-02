import { useEffect, useRef, useState } from "react";

// Gold in the NavBar: when it changes, the number "pops" and +235g / −100g flies up
export default function GoldCounter({ gold, loaded }) {
  const previous = useRef(gold);
  const [change, setChange] = useState(null); // { id, amount }

  useEffect(() => {
    const amount = gold - previous.current;
    previous.current = gold;
    // The first load from Firestore (0 -> saved gold) is not an "earning", so no animation
    if (amount === 0 || !loaded) return;
    const id = Date.now();
    setChange({ id, amount });
    const timer = setTimeout(() => setChange((c) => (c?.id === id ? null : c)), 1400);
    return () => clearTimeout(timer);
  }, [gold, loaded]);

  return (
    <span className="nav-gold">
      {/* key: a new element after every change, so the animation starts again */}
      <span key={change?.id ?? "start"} className={change ? "gold-value is-changed" : "gold-value"}>
        {gold}g
      </span>
      {change && (
        <span key={`float-${change.id}`} className={change.amount > 0 ? "gold-float is-plus" : "gold-float is-minus"} aria-hidden="true">
          {change.amount > 0 ? `+${change.amount}` : `−${-change.amount}`}g
        </span>
      )}
    </span>
  );
}
