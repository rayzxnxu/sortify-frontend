function CardItem({ card }) {
  return (
    <div
      style={{
        border: "1px solid #444",
        borderRadius: 12,
        padding: 16,
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      {card.image ? (
        <img
          src={card.image}
          alt={card.name}
          style={{
            width: "100%",
            height: 220,
            objectFit: "contain",
            borderRadius: 8,
            backgroundColor: "rgba(255,255,255,0.04)",
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: 220,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.06)",
            opacity: 0.7,
          }}
        >
          Kartu #{card.id}
        </div>
      )}

      <h3 style={{ margin: "4px 0 0", fontSize: 16 }}>{card.name}</h3>
      <span style={{ fontSize: 13, opacity: 0.75 }}>
        ID #{card.id} • {card.kategori}
      </span>

      {card.description && (
        <p style={{ margin: 0, fontSize: 13, opacity: 0.85 }}>
          {card.description}
        </p>
      )}

      <div
        style={{
          marginTop: "auto",
          paddingTop: 8,
          borderTop: "1px solid rgba(255,255,255,0.12)",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 13,
        }}
      >
        <span>
          Dimiliki: <strong>{card.balance}</strong>
        </span>
        <span>
          Sisa Kuota: <strong>{card.remainingQuota}</strong>/{card.maxQuota}
        </span>
      </div>
    </div>
  );
}

export default CardItem;
