import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import movieService from "../services/movieService";
import SekeletonLoadingLogo from "../components/layouts/SekeletonLoadingLogo";
import { Link, useParams, useNavigate } from "react-router";
import { Pagination } from "antd";
import FavoriteButton from "../components/layouts/FavoriteButton";
const SELECT_CLASS =
  "bg-gray-800 text-gray-300 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full p-2 border border-gray-700 outline-none";

const getInitialFilters = pageType => {
  if (pageType === "danh-sach") {
    return { sort_field: "modified.time", sort_type: "desc", category: "", sort_lang: "", country: "", year: "" };
  }
  if (pageType === "quoc-gia") {
    return { sort_field: "", sort_type: "", sort_lang: "", category: "", year: "", limit: "28" };
  }
  // the-loai
  return { sort_field: "", sort_type: "", sort_lang: "", country: "", year: "", limit: "28" };
};

// pageType: "danh-sach" | "quoc-gia" | "the-loai"
const MovieListPage = ({ pageType = "danh-sach", type_list: typeListProp }) => {
  const { type_list: typeListParam } = useParams();
  const type_list = pageType === "danh-sach" ? typeListProp : typeListParam;

  const navigate = useNavigate();

  const [movieData, setMovieData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [filterData, setFilterData] = useState({ countryList: [], categoryList: [] });
  const [filters, setFilters] = useState(() => getInitialFilters(pageType));

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 15 }, (_, i) => currentYear - i);

  useEffect(() => {
    setFilters(getInitialFilters(pageType));
    setCurrentPage(1);
  }, [type_list, pageType]);

  useEffect(() => {
    let active = true;
    const fetchApi = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        setMovieData(null);
        let res;
        if (pageType === "danh-sach") {
          res = await movieService.getMoviebyFillter({ type_list, page: currentPage, ...filters });
        } else if (pageType === "quoc-gia") {
          res = await movieService.getMovieByCountry({ type_list, page: currentPage, ...filters });
          if (res.status === "error") throw new Error("Không tìm thấy danh mục.");
        } else {
          res = await movieService.getMovieByCategory({ type_list, page: currentPage, ...filters });
          if (!res.status) throw new Error("Không tìm thấy danh mục.");
        }
        const [countryList, categoryList] = await Promise.all([movieService.getCountry(), movieService.getCategory()]);
        if (active) {
          setFilterData({ countryList, categoryList });
          setMovieData(res.data);
        }
      } catch (err) {
        console.error("Lỗi:", err);
        if (active) setLoadError(err.response?.status === 404 ? "Danh mục không tồn tại hoặc không khả dụng." : "Không thể tải danh sách phim. Vui lòng thử lại.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchApi();
    return () => { active = false; };
  }, [type_list, currentPage, filters, pageType, navigate]);

  const onPageChange = pageNumber => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFilterChange = e => {
    const { name, value } = e.target;
    if (pageType === "quoc-gia" && name === "country") {
      navigate(value ? `/quoc-gia/${value}` : "/");
      return;
    }
    if (pageType === "the-loai" && name === "category") {
      navigate(value ? `/the-loai/${value}` : "/");
      return;
    }
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  if (loadError) return <div role="alert" className="min-h-screen pt-32 text-center text-gray-200">{loadError}</div>;
  if (isLoading || !movieData) {
    return <SekeletonLoadingLogo />;
  }

  const categorySelectValue = pageType === "the-loai" ? type_list : filters.category;
  const countrySelectValue = pageType === "quoc-gia" ? type_list : filters.country;

  const pageTitle = movieData.titlePage ? `${movieData.titlePage} - PaoPhim` : "PaoPhim - Xem phim trực tuyến miễn phí";

  return (
    <div key={type_list} className="w-full h-full pt-[70px] p-4">
      <Helmet>
        <title>{pageTitle}</title>
        <meta
          name="description"
          content={`${movieData.titlePage || "Danh sách phim"} - Xem phim online miễn phí chất lượng cao tại PaoPhim.`}
        />
      </Helmet>
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4">
        <p className="text-2xl text-amber-50 font-medium whitespace-nowrap">{movieData.titlePage}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 w-full xl:w-auto">
          <select name="sort_field" value={filters.sort_field} onChange={handleFilterChange} className={SELECT_CLASS}>
            <option value="modified.time">Thời gian cập nhật</option>
            <option value="_id">Ngày đăng</option>
            <option value="year">Năm sản xuất</option>
          </select>

          <select name="sort_type" value={filters.sort_type} onChange={handleFilterChange} className={SELECT_CLASS}>
            <option value="desc">Mới nhất</option>
            <option value="asc">Cũ nhất</option>
          </select>

          <select name="category" value={categorySelectValue} onChange={handleFilterChange} className={SELECT_CLASS}>
            <option value="">Tất cả thể loại</option>
            {filterData.categoryList?.map(cat => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select name="sort_lang" value={filters.sort_lang} onChange={handleFilterChange} className={SELECT_CLASS}>
            <option value="">Tất cả ngôn ngữ</option>
            <option value="vietsub">Vietsub</option>
            <option value="thuyet-minh">Thuyết minh</option>
            <option value="long-tieng">Lồng tiếng</option>
          </select>

          <select name="country" value={countrySelectValue} onChange={handleFilterChange} className={SELECT_CLASS}>
            <option value="">Tất cả quốc gia</option>
            {filterData.countryList?.map(item => (
              <option key={item._id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>

          <select name="year" value={filters.year} onChange={handleFilterChange} className={SELECT_CLASS}>
            <option value="">Tất cả năm</option>
            {years.map(y => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-7 gap-5 mb-8">
        {!movieData.items?.length ? (
          <p className="text-[18px] col-span-2 font-medium text-amber-50">Không có kết quả cần tìm!</p>
        ) : (
          movieData.items.map(item => {
            return (
              <div
                key={item.slug}
                className="block text-center text-amber-50 font-medium group hover:text-yellow-500 transition-colors"
              >
                <div className="relative overflow-hidden rounded-lg mb-2">
                  <FavoriteButton movie={item} className="absolute right-2 top-2 z-20" />
                  <Link to={`/phim/${item.slug}`} className="block">
                    <div className="absolute top-0 flex items-center h-6 w-fit bg-gray-800 text-orange-400 mt-1 ml-1 px-1 py-1 font-medium rounded-md">
                      <span className="leading-none font-medium">
                        {item.episode_current.includes("Hoàn Tất")
                          ? item.episode_current.match(/\(([^)]+)\)/)?.[1] || "Full"
                          : item.episode_current}
                      </span>
                    </div>
                    <img
                      className="object-cover w-full aspect-[2/3] group-hover:scale-105 transition-transform duration-300"
                      src={`https://phimimg.com/${item.poster_url}`}
                      alt={item.name}
                      loading="lazy"
                    />
                  </Link>
                </div>
                <Link to={`/phim/${item.slug}`} className="line-clamp-2 text-sm">
                  {item.name}
                </Link>
              </div>
            );
          })
        )}
      </div>

      <div>
        <Pagination
          total={movieData.params.pagination.totalItems}
          showSizeChanger={false}
          align="center"
          defaultPageSize={movieData.params.pagination.totalItemsPerPage}
          current={currentPage}
          onChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default MovieListPage;
