import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import adminService from "../services/adminService";

const sections = [
  { type: "movies", title: "Phim bị chặn" },
  { type: "categories", title: "Thể loại bị chặn" },
  { type: "countries", title: "Quốc gia bị chặn" },
];

function AdminContent() {
  const [policy, setPolicy] = useState(null);
  const [options, setOptions] = useState({ categories: [], countries: [] });
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.allSettled([adminService.getPolicy(), adminService.getOptions("categories"), adminService.getOptions("countries")])
      .then(([data, categories, countries]) => {
        if (data.status === "fulfilled") setPolicy(data.value);
        else setError(data.reason.response?.data?.message || "Không thể tải danh sách chặn.");
        setOptions({
          categories: categories.status === "fulfilled" ? categories.value : [],
          countries: countries.status === "fulfilled" ? countries.value : [],
        });
        if (data.status === "fulfilled" && (categories.status === "rejected" || countries.status === "rejected")) {
          setError("Không thể tải đầy đủ lựa chọn từ KKPhim; bạn vẫn có thể bỏ chặn các mục đã lưu.");
        }
      });
  }, []);

  const change = async (type, item, blocked) => {
    setBusy(true);
    setError("");
    try {
      setPolicy(blocked ? await adminService.unblock(type, item.slug) : await adminService.block(type, item));
    } catch (err) {
      setError(err.response?.data?.message || "Không thể cập nhật danh sách.");
    } finally { setBusy(false); }
  };

  const search = async event => {
    event.preventDefault();
    if (!keyword.trim()) return;
    setBusy(true);
    setError("");
    try { setResults(await adminService.search(keyword.trim())); }
    catch (err) { setError(err.response?.data?.message || "Không thể tìm phim."); }
    finally { setBusy(false); }
  };

  return (
    <main className="min-h-screen bg-[#111114] text-gray-200 pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Quản trị nội dung</h1>
          <p className="text-gray-400 mt-2">Phim bị chặn theo tên phim, thể loại hoặc quốc gia sẽ không hiển thị trên website.</p>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-950 text-red-200 p-4">{error}</p>}
        {!policy ? !error && <p>Đang tải dữ liệu quản trị...</p> : (
          <>
            <section className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <h2 className="text-xl font-semibold text-white mb-3">Tìm phim để chặn</h2>
              <form onSubmit={search} className="flex gap-2">
                <input aria-label="Tên phim" value={keyword} onChange={event => setKeyword(event.target.value)}
                  placeholder="Nhập tên phim" maxLength={100}
                  className="min-w-0 flex-1 rounded bg-gray-800 px-3 py-2 text-white" />
                <button disabled={busy} className="rounded bg-amber-500 text-black px-4 py-2 disabled:opacity-50">Tìm kiếm</button>
              </form>
              <ul className="mt-4 space-y-2">
                {results.map(item => {
                  const blocked = policy.movies.some(entry => entry.slug === item.slug);
                  return <li key={item.slug} className="flex items-center justify-between gap-3 border-b border-gray-800 pb-2">
                    <span>{item.name} <span className="text-gray-500 text-sm">({item.slug})</span></span>
                    <button disabled={busy} onClick={() => change("movies", item, blocked)} className="text-amber-400 disabled:opacity-50">
                      {blocked ? "Bỏ chặn" : "Chặn"}
                    </button>
                  </li>;
                })}
              </ul>
            </section>
            {sections.map(({ type, title }) => (
              <section key={type} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h2 className="text-xl font-semibold text-white mb-3">{title} ({policy[type].length})</h2>
                {type !== "movies" && (
                  <select aria-label={`Thêm ${title.toLowerCase()}`} value="" disabled={busy} onChange={event => {
                    const item = options[type].find(option => option.slug === event.target.value);
                    if (item) change(type, item, false);
                  }} className="w-full rounded bg-gray-800 px-3 py-2 mb-4 text-white">
                    <option value="">Chọn để chặn...</option>
                    {options[type].filter(item => !policy[type].some(entry => entry.slug === item.slug)).map(item =>
                      <option key={item.slug} value={item.slug}>{item.name}</option>)}
                  </select>
                )}
                {policy[type].length === 0 ? <p className="text-gray-500">Chưa có mục nào.</p> :
                  <ul className="space-y-2">{policy[type].map(item => (
                    <li key={item.slug} className="flex justify-between gap-3 border-b border-gray-800 pb-2">
                      <span>{item.name || item.slug} <span className="text-gray-500 text-sm">({item.slug})</span></span>
                      <button disabled={busy} onClick={() => change(type, item, true)} className="text-amber-400 disabled:opacity-50">Bỏ chặn</button>
                    </li>
                  ))}</ul>}
              </section>
            ))}
          </>
        )}
      </div>
    </main>
  );
}

export default function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/dang-nhap" replace />;
  if (user?.role !== "admin") return <div className="min-h-screen bg-[#111114] text-white text-center pt-32">Bạn không có quyền truy cập.</div>;
  return <AdminContent />;
}
