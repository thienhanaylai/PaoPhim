import logoPao from "../../assets/logoPaoNgang.png";
import { Input, Dropdown, Space, ConfigProvider, Avatar } from "antd";
import { CloseOutlined, MenuOutlined, SearchOutlined, UserOutlined, LogoutOutlined, HeartOutlined } from "@ant-design/icons";
import { useEffect, useRef, useState } from "react";
const { Search } = Input;
import { NavLink, useNavigate } from "react-router";
import CategoryMenu from "./CategoryMenu";
import movieService from "../../services/movieService";
import useDebounce from "../../hooks/useDebounce";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearch, setIsSearch] = useState(false);
  const [isCategory, setIsCategory] = useState([]);
  const [isCountry, setIsCountry] = useState([]);
  const [isListMovie, setIsListMovie] = useState([]);
  const [isKeyword, setIsKeyWord] = useState("");
  const [isScroll, setIsScroll] = useState(false);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(isKeyword, 500);
  const { user, isAuthenticated, logout } = useAuth();
  const [isAvatar, setIsAvatar] = useState(null);
  useEffect(() => {
    const fetchApi = async () => {
      try {
        const res = await movieService.getCategory();
        const res1 = await movieService.getCountry();
        if (isAuthenticated) {
          const user = await authService.getProfile();
          setIsAvatar(user.data.avatar);
        }

        setIsCategory(res);
        setIsCountry(res1);
      } catch (err) {
        console.error("Lỗi:", err);
      }
    };
    fetchApi();
  }, [isAuthenticated]);
  useEffect(() => {
    let active = true;
    if (debouncedQuery) {
      const fetchApi = async () => {
        try {
          const res = await movieService.getMovieBySearch({ keyword: debouncedQuery });
          if (active) setIsListMovie(res.data?.items || []);
        } catch (err) {
          console.error("Lỗi:", err);
          if (active) setIsListMovie([]);
        }
      };
      fetchApi();
    }
    return () => { active = false; };
  }, [debouncedQuery]);

  const menuItems = [
    { label: "Phim mới", link: "" },
    {
      label: (
        <ConfigProvider
          theme={{
            components: {
              Dropdown: { colorBgElevated: "#1a1a2e", colorText: "#fff", colorTextDisabled: "#666" },
            },
          }}
        >
          <Dropdown
            arrow={{ pointAtCenter: true }}
            popupRender={() => <CategoryMenu CategoryList={isCategory} type={"the-loai"} />}
          >
            <span
              onClick={e => {
                e.preventDefault();
                navigate("/");
              }}
              className="cursor-pointer"
            >
              <Space>Thể Loại ▾</Space>
            </span>
          </Dropdown>
        </ConfigProvider>
      ),
      link: "dropdown1",
    },
    {
      label: (
        <ConfigProvider
          theme={{
            components: {
              Dropdown: { colorBgElevated: "#1a1a2e", colorText: "#fff", colorTextDisabled: "#666" },
            },
          }}
        >
          <Dropdown
            arrow={{ pointAtCenter: true }}
            popupRender={() => <CategoryMenu CategoryList={isCountry} type={"quoc-gia"} />}
          >
            <span
              onClick={e => {
                e.preventDefault();
                navigate("/");
              }}
              className="cursor-pointer"
            >
              <Space>Quốc gia ▾</Space>
            </span>
          </Dropdown>
        </ConfigProvider>
      ),
      link: "dropdown2",
    },
    { label: "Phim bộ", link: "/phim-bo" },
    { label: "Phim Lẻ", link: "/phim-le" },
  ];

  const userMenuItems = [
    ...(user?.role === "admin" ? [{
      key: "admin",
      label: <span className="text-white font-medium">Quản trị nội dung</span>,
      icon: <UserOutlined className="text-amber-400" />,
      onClick: () => navigate("/admin"),
    }] : []),
    {
      key: "profile",
      label: <span className="text-white font-medium">Trang cá nhân</span>,
      icon: <UserOutlined className="text-amber-400" />,
      onClick: () => navigate("/trang-ca-nhan"),
    },
    {
      key: "favorite",
      label: <span className="text-white font-medium">Phim yêu thích</span>,
      icon: <HeartOutlined className="text-red-400" />,
      onClick: () => navigate("/phim-yeu-thich"),
    },
    {
      key: "logout",
      label: <span className="text-white font-medium">Đăng xuất</span>,
      icon: <LogoutOutlined className="text-amber-400" />,
      danger: true,
      onClick: () => {
        logout();
        navigate("/");
      },
    },
  ];
  useEffect(() => {
    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 10) {
        setIsScroll(true);
      } else {
        setIsScroll(false);
      }
    };

    window.addEventListener("scroll", updateScrollDirection);

    return () => window.removeEventListener("scroll", updateScrollDirection);
  }, []);
  const menuRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = event => {
      if (isOpen && menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);
  return (
    <>
      <div
        className={`${isScroll ? "bg-linear-to-t from-blue-950/15  to-[#0d071f] backdrop-blur-md fixed " : "absolute bg-transparent "}transition duration-300 ease-in-out navbar animate-fade-down animate-once animate-duration-[500ms] animate-delay-200 animate-ease-in w-full h-[70px]  left-0 top-0 px-4 flex items-center justify-between lg:justify-around lg:justify-around z-50`}
      >
        <div ref={menuRef} className="w-fit h-full flex items-center ">
          <a
            onClick={() => setIsOpen(!isOpen)}
            className="transition ease-in-out duration-500 text-white lg:hidden block p-4 hover:text-neutral-50! focus:text-neutral-50! "
          >
            {isOpen ? <CloseOutlined /> : <MenuOutlined />}
          </a>
          <div
            className={`${isOpen ? "block" : "hidden"} block lg:hidden animate-fade-down animate-duration-500 w-fit h-auto p-2 ml-1 rounded-lg flex flex-col bg-[#0d071f] fixed left-0 top-[70px]`}
          >
            {menuItems?.map(item => {
              return (
                <div className="my-2" key={item.link}>
                  {item.link.includes("dropdown") ? (
                    <div className="px-[25px] text-amber-50 font-medium hover:text-[#535bf2]!">{item.label}</div>
                  ) : (
                    <NavLink className="p-[25px] text-amber-50 font-medium" to={item.link}>
                      {item.label}
                    </NavLink>
                  )}
                </div>
              );
            })}
            <div className="my-2 px-4">
              {isAuthenticated ? (
                <ConfigProvider
                  theme={{
                    components: {
                      Dropdown: { colorBgElevated: "#1a1a2e", colorText: "#fff", colorTextDisabled: "#666" },
                    },
                  }}
                >
                  <Dropdown menu={{ items: userMenuItems }} arrow={{ pointAtCenter: true }} placement="" trigger={["click"]}>
                    <button className="flex items-center gap-2 px-2 py-1.5 rounded-full border border-amber-400/40 hover:border-amber-400 transition-all cursor-pointer">
                      <Avatar size={28} src={isAvatar || undefined} icon={<UserOutlined />} className="bg-amber-500" />
                      <span className="text-amber-50 text-sm font-medium max-w-[100px] truncate">{user?.username}</span>
                    </button>
                  </Dropdown>
                </ConfigProvider>
              ) : (
                <NavLink className="p-[25px] text-amber-400 font-semibold" to="/dang-nhap" onClick={() => setIsOpen(false)}>
                  Đăng nhập
                </NavLink>
              )}
            </div>
          </div>

          <a href="/" className={`${isSearch ? "hidden" : "block"} md:block w-fit h-full`}>
            <img src={logoPao} className="w-auto h-full object-contain" alt="" />
          </a>
        </div>
        <div className="flex items-center">
          <a onClick={() => setIsSearch(!isSearch)} className={`text-white md:hidden block m-2`}>
            {isSearch ? <CloseOutlined /> : <SearchOutlined />}
          </a>

          <div className={`${isSearch ? "block" : "hidden"} relative md:block`}>
            <ConfigProvider
              theme={{
                components: {
                  Input: {
                    colorBgContainer: "transparent",
                    activeBg: "#ffffff6c",
                    hoverBg: "#ffffff6c",
                    colorBorder: "#ffffff",
                    activeBorderColor: "#fff",
                    hoverBorderColor: "#fff",
                    colorText: "#ffffff",
                    colorTextPlaceholder: "#fffbeb",
                  },
                  Button: {
                    defaultHoverBorderColor: "#fff",
                    defaultBg: "transparent",
                    defaultColor: "#fff",
                    defaultHoverColor: "#000",
                  },
                },
              }}
            >
              <Search
                className=" placeholder:text-amber-50!  lg:w-70! xl:w-96!"
                size="large"
                placeholder="Tìm kiếm"
                value={isKeyword}
                onChange={e => {
                  setIsKeyWord(e.target.value);
                  setIsListMovie([]);
                }}
                onSearch={value => {
                  if (value) {
                    navigate(`tim-kiem/${value}`);
                    setIsKeyWord("");
                    if (document.activeElement) {
                      document.activeElement.blur();
                    }
                  }
                }}
                allowClear
              />
            </ConfigProvider>
            {isKeyword && isKeyword === debouncedQuery && isListMovie && isListMovie.length > 0 && (
              <div className="absolute top-full left-0 w-full mt-1 bg-[#10112c] rounded-md shadow-lg z-50 max-h-[400px] overflow-y-auto">
                <div className="flex flex-col py-2">
                  {isListMovie.map(movie => (
                    <div
                      key={movie._id || movie.slug}
                      onClick={() => {
                        navigate(`/phim/${movie.slug}`);
                        setIsKeyWord("");
                        setIsListMovie([]);
                      }}
                      className="group flex items-center gap-3 px-4 py-2  hover:bg-gray-100 cursor-pointer transition-colors"
                    >
                      <img
                        src={`${movie.poster_url} `}
                        alt={movie.name}
                        className="w-12 h-16 object-cover rounded-sm hover:text-black"
                        loading="lazy"
                      />
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm  font-semibold group-hover:text-black text-amber-50 truncate">{movie.name}</span>
                        <span className="text-xs text-gray-500 truncate">{movie.origin_name || movie.year}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className={`hidden lg:grid grid-rows-1 grid-cols-6 items-center`}>
          {menuItems?.map((item, index) => {
            return (
              <div className={`col-start-${index + 1}`} key={item.link}>
                {item.link.includes("dropdown") ? (
                  <span className="px-[15px]  text-amber-50 font-medium hover:text-[#535bf2]!">{item.label}</span>
                ) : (
                  <NavLink className="px-[15px] text-amber-50 font-medium" to={item.link}>
                    {item.label}
                  </NavLink>
                )}
              </div>
            );
          })}
          {isAuthenticated ? (
            <ConfigProvider
              theme={{
                components: {
                  Dropdown: { colorBgElevated: "#1a1a2e", colorText: "#fff", colorTextDisabled: "#666" },
                },
              }}
            >
              <Dropdown menu={{ items: userMenuItems }} arrow={{ pointAtCenter: true }} placement="bottom" trigger={["click"]}>
                <button className="flex items-center gap-2 px-2 py-1.5 rounded-full border border-amber-400/40 hover:border-amber-400 transition-all cursor-pointer">
                  <Avatar size={28} src={isAvatar || undefined} icon={<UserOutlined />} className="bg-amber-500" />
                  <span className="text-amber-50 text-sm font-medium max-w-[100px] truncate">{user?.username}</span>
                </button>
              </Dropdown>
            </ConfigProvider>
          ) : (
            <button
              onClick={() => navigate("/dang-nhap")}
              className="ml-3 px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold transition-all cursor-pointer shadow-[0_0_12px_rgba(245,158,11,0.35)]"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
