import { useState } from "react";

function CardItem({ card }) {
  const [imgError, setImgError] = useState(false);
  const variant = [1, 2, 3].includes(Number(card.id)) ? Number(card.id) : 2;

  return (
    <article className="edu-card">
      <div className={`edu-card-media edu-card-media--${variant}`}>
        <span className={`edu-card-pill edu-card-pill--${variant}`}>
          ERC-1155 • #{card.id}
        </span>

        {card.image && !imgError ? (
          <img
            src={card.image}
            alt={card.name}
            className="edu-card-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="edu-card-fallback">
            <p className="edu-card-fallback-title">
              ID #{card.id} • {card.kategori}
            </p>
            <p className="edu-card-fallback-sub">Koleksi Edukasi Pilah Sampah</p>
          </div>
        )}
      </div>

      <h3 className="edu-card-title">{card.name}</h3>
      <span className="edu-card-meta">
        ID #{card.id} • {card.kategori}
      </span>

      {card.description && (
        <p className="edu-card-desc">{card.description}</p>
      )}

      <div className="edu-card-footer">
        <span>
          Dimiliki: <strong>{card.balance}</strong>
        </span>
        <span>
          Sisa Kuota: <strong>{card.remainingQuota}</strong>/{card.maxQuota}
        </span>
      </div>
    </article>
  );
}

export default CardItem;