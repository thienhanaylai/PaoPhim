import { HeartFilled, HeartOutlined } from "@ant-design/icons";
import { useFavorites } from "../../context/MovieContext";

const FavoriteButton = ({ movie, className = "" }) => {
  const { favoriteIds, toggleFavorite } = useFavorites();
  const isFavorite = favoriteIds?.has(movie?.slug) || false;

  const handleClick = event => {
    event.preventDefault();
    event.stopPropagation();

    toggleFavorite({
      slug: movie.slug,
      name: movie.name,
      thumb_url: movie.thumb_url,
      poster_url: movie.poster_url,
    });
  };

  return (
    <button
      type="button"
      aria-label={isFavorite ? `Xóa ${movie.name} khỏi phim yêu thích` : `Thêm ${movie.name} vào phim yêu thích`}
      aria-pressed={isFavorite}
      title={isFavorite ? "Xóa khỏi phim yêu thích" : "Thêm vào phim yêu thích"}
      className={`inline-flex items-center justify-center rounded-full bg-black/60 p-2 text-xl transition hover:scale-110 hover:bg-black/80 ${className}`}
      onClick={handleClick}
    >
      {isFavorite ? <HeartFilled className="text-amber-500" /> : <HeartOutlined className="text-white hover:text-red-400" />}
    </button>
  );
};

export default FavoriteButton;
