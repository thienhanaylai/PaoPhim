import React, { createContext, useState, useEffect, useMemo, useContext } from "react";
import userService from "../services/userService";
import movieService from "../services/movieService";
import { useAuth } from "./AuthContext";
import { notification } from "antd";

const FavoriteContext = createContext();
const LOCAL_FAVORITES_KEY = "paophim_guest_favorites";

const getLocalFavorites = () => {
  try {
    const storedFavorites = localStorage.getItem(LOCAL_FAVORITES_KEY);
    const favorites = storedFavorites ? JSON.parse(storedFavorites) : [];
    return Array.isArray(favorites) ? favorites : [];
  } catch {
    return [];
  }
};

const saveLocalFavorites = favorites => {
  try {
    localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error("Lỗi lưu phim yêu thích trên thiết bị:", error);
  }
};

const normalizeMovie = movie => ({
  slug: movie.slug,
  name: movie.name,
  thumb_url: movie.thumb_url,
  poster_url: movie.poster_url,
});

export const FavoriteProvider = ({ children }) => {
  const [favoriteMovies, setFavoriteMovies] = useState([]);
  const [visibleFavorites, setVisibleFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  const showNotice = (type, message, description) => {
    notification[type]({
      message: message,
      description,
      placement: "top",
    });
  };

  useEffect(() => {
    let isActive = true;

    const loadFavorites = async () => {
      setLoading(true);

      if (!isAuthenticated) {
        setFavoriteMovies(getLocalFavorites());
        setLoading(false);
        return;
      }

      try {
        const res = await userService.getFavoriteMovie({ userId: user?.id });
        if (isActive) setFavoriteMovies(res?.favoriteMovie || []);
      } catch (error) {
        console.error("Lỗi tải phim yêu thích:", error);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadFavorites();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    let active = true;
    setVisibleFavorites([]);
    const resolveFavorites = async () => {
      const slugs = favoriteMovies.map(movie => movie?.slug)
        .filter(slug => typeof slug === "string" && /^[a-z0-9-]{1,200}$/.test(slug));
      const resolved = [];
      try {
        for (let index = 0; index < slugs.length; index += 50) {
          const result = await movieService.resolveFavorites(slugs.slice(index, index + 50));
          resolved.push(...result.movies);
        }
        if (active) setVisibleFavorites(resolved);
      } catch (error) {
        console.error("Không thể kiểm tra phim yêu thích:", error);
      }
    };
    resolveFavorites();
    return () => { active = false; };
  }, [favoriteMovies]);

  const favoriteIds = useMemo(() => {
    return new Set(Array.isArray(favoriteMovies) ? favoriteMovies.map(movie => movie.slug) : []);
  }, [favoriteMovies]);

  const toggleFavorite = async movie => {
    const normalizedMovie = normalizeMovie(movie);

    if (!isAuthenticated) {
      const localFavorites = getLocalFavorites();
      const isExist = localFavorites.some(item => item.slug === normalizedMovie.slug);
      const nextFavorites = isExist
        ? localFavorites.filter(item => item.slug !== normalizedMovie.slug)
        : [...localFavorites, normalizedMovie];

      saveLocalFavorites(nextFavorites);
      setFavoriteMovies(nextFavorites);
      showNotice(
        isExist ? "info" : "success",
        isExist ? "Đã xóa khỏi phim yêu thích" : "Đã lưu phim yêu thích",
        "Phim được lưu trên thiết bị này. Đăng nhập để đồng bộ danh sách yêu thích.",
      );
      return;
    }

    try {
      const isExist = favoriteIds.has(normalizedMovie.slug);
      if (isExist) {
        const res = await userService.deleteFavoriteMovie({ userId: user?.id, slug: normalizedMovie.slug });
        setFavoriteMovies(res);
      } else {
        const res = await userService.addFavoriteMovie({ userId: user?.id, movieData: normalizedMovie });
        setFavoriteMovies(res.favorites);
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật yêu thích:", error);
      try {
        const res = await userService.getFavoriteMovie({ userId: user?.id });
        setFavoriteMovies(res?.favoriteMovie || []);
      } catch (refreshError) {
        console.error("Lỗi tải lại phim yêu thích:", refreshError);
      }
    }
  };

  return (
    <FavoriteContext.Provider value={{ favoriteMovies: visibleFavorites, favoriteIds, toggleFavorite, loading }}>
      {children}
    </FavoriteContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useFavorites = () => useContext(FavoriteContext);
