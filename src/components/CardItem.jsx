function CardItem({ card }) {
  return (
    <div
      style={{
        border: "1px solid #444",
        borderRadius: 12,
        padding: 16,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 48, lineHeight: 1.3 }}>{card.emoji}</div>
      <h3 style={{ margin: "8px 0 4px" }}>{card.name}</h3>
      <p style={{ margin: 0, opacity: 0.7 }}>{card.rarity}</p>
      <p style={{ margin: "8px 0 0" }}>Dimiliki: {card.balance}</p>
    </div>
  );
}

export default CardItem;