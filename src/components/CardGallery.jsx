import CardItem from "./CardItem";

function CardGallery({ cards, loading }) {
  if (loading) {
    return (
      <p className="empty-state">Memuat data kartu dari Sepolia &amp; IPFS...</p>
    );
  }

  if (!cards.length) {
    return <p className="empty-state">Belum ada kartu.</p>;
  }

  return (
    <div className="card-grid">
      {cards.map((card) => (
        <CardItem key={card.id} card={card} />
      ))}
    </div>
  );
}

export default CardGallery;