import CardItem from "./CardItem";

function CardGallery({ cards, loading }) {
  if (loading) return <p>Memuat data kartu dari Sepolia &amp; IPFS...</p>;
  if (!cards.length) return <p>Belum ada kartu.</p>;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: 16,
      }}
    >
      {cards.map((card) => (
        <CardItem key={card.id} card={card} />
      ))}
    </div>
  );
}

export default CardGallery;
