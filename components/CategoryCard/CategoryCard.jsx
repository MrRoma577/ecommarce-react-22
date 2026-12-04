import { Link } from "react-router-dom";
import "./CategoryCard.css";

export default function CategoryCard({ category }) {
  const id = category._id || category.id;

  return (
    <Link to={`/categories/${id}`} className="category-card">
      <div className="category-card__media">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
        />
      </div>
      <h4 className="category-card__name">{category.name}</h4>
    </Link>
  );
}