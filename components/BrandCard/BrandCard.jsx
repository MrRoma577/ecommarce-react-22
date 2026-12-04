import { Link } from "react-router-dom";
import "./BrandCard.css";

export default function BrandCard({ brand }) {
  const id = brand._id || brand.id;

  return (
    <Link to={`/brands/${id}`} className="brand-card">
      <img src={brand.image} alt={brand.name} loading="lazy" />
    </Link>
  );
}