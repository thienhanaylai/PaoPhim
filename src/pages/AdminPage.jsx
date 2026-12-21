import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, Navigate } from "react-router";
import { Ban, Check, Film, Globe, Layers, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import adminService from "../services/adminService";

const groups = [
  { key: "movies", label: "Phim", Icon: Film },
  { key: "categories", label: "Thể loại", Icon: Layers },
  { key: "countries", label: "Quốc gia", Icon: Globe },
];
const field = "min-w-0 rounded-xl border border-white/15 bg-[#101013] px-3 py-2.5 text-sm text-white outline-none focus:border-amber-400";
const primary = "inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 font-semibold text-black hover:bg-amber-400 disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm hover:border-amber-400 hover:text-amber-400 disabled:opacity-50";
const normalize = value => value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");

function ConfirmChange({ pending, close, save, busy }) {
  const dialog = useRef(null);
  const { item, blocked, label } = pending;
  const action = blocked ? "Bỏ chặn" : "Chặn";
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="confirm-title" onCancel={e => busy ? e.preventDefault() : close()}
      className="m-auto w-[min(92vw,440px)] rounded-2xl border border-white/10 bg-[#1b1b20] p-6 text-white backdrop:bg-black/75">
      <form onSubmit={event => {
        event.preventDefault();
        save(new FormData(event.currentTarget).get("reason") || "");
      }}>
        <h2 id="confirm-title" className="text-xl font-bold">{action} {label.toLowerCase()}?</h2>
        <p className="mt-4 break-words font-semibold text-amber-400">{item.name || item.slug}</p>
        <p className="mt-2 text-sm text-zinc-300">{blocked
          ? "Phim vẫn bị ẩn nếu còn áp dụng quy tắc chặn khác."
          : label === "Phim" ? "Phim sẽ bị ẩn trên toàn bộ website." : "Tất cả phim thuộc nhóm này sẽ bị ẩn trên website."}</p>
        {!blocked && <label className="mt-5 block text-sm">Lý do chặn (tùy chọn)
          <textarea name="reason" maxLength={300} rows={3} className={`${field} mt-2 w-full`} placeholder="Ghi chú nội bộ cho quản trị viên" />
        </label>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={busy} onClick={close} className={secondary}>Hủy</button>
          <button disabled={busy} className={primary}>{busy ? "Đang lưu…" : action}</button>
        </div>
      </form>
    </dialog>
  );
}

function Workspace({ policy, options, update, notify }) {
  const [group, setGroup] = useState(groups[0]);
  const [filter, setFilter] = useState("");
  const [mode, setMode] = useState("name");
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState(null);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const { key, label, Icon } = group;
  const blocked = new Map(policy[key].map(item => [item.slug, item]));
  const visible = [...blocked.values()].reverse().filter(item =>
    normalize(`${item.name} ${item.slug} ${item.reason || ""}`).includes(normalize(filter.trim())));
  const candidates = key === "movies" ? results : options[key]?.filter(item => !blocked.has(item.slug));

  async function search(event) {
    event.preventDefault();
    if (busy || !keyword.trim()) return;
    setBusy(true);
    setResults(null);
    notify(null);
    try {
      setResults(await adminService.search(keyword.trim(), mode));
    } catch (error) {
      notify({ error: true, text: error.response?.data?.message || "Không thể tìm phim. Vui lòng thử lại." });
    } finally { setBusy(false); }
  }

  async function save(reason) {
    if (busy) return;
    const { item, blocked } = pending;
    setBusy(true);
    try {
      const data = blocked ? await adminService.unblock(key, item.slug) : await adminService.block(key, item, reason);
      update(data);
      setFilter("");
      notify({ text: `Đã ${blocked ? "bỏ chặn" : "chặn"} ${item.name || item.slug}.` });
    } catch (error) {
      notify({ error: true, text: error.response?.data?.message || "Không thể lưu. Hãy tải lại để kiểm tra danh sách." });
    } finally {
      setPending(null);
      setBusy(false);
    }
  }

  function row(item, saved = false) {
    const direct = blocked.has(item.slug);
    const matches = saved ? [] : ["categories", "countries"].flatMap(type =>
      policy[type].filter(entry => item[type]?.includes(entry.slug)).map(entry => entry.name || entry.slug));
    const poster = item.poster_url;
    return (
      <li key={item.slug} className="flex items-center gap-3 border-b border-white/8 py-4 last:border-0">
        {poster ? <img loading="lazy" alt="" className="h-16 w-11 rounded-lg object-cover"
          src={poster.startsWith("https://") ? poster : `https://phimimg.com/${poster}`} /> :
          <span className="hidden rounded-xl bg-white/5 p-3 text-zinc-400 sm:block"><Icon size={18} /></span>}
        <div className="min-w-0 flex-1 break-words">
          <p className="font-medium text-white">{item.name || item.slug} {item.year && `(${item.year})`}</p>
          <p className="mt-1 text-xs text-zinc-400">{item.slug}</p>
          {item.blockedAt && <p className="mt-1 text-xs text-zinc-400">Chặn ngày {new Date(item.blockedAt).toLocaleDateString("vi-VN")}</p>}
          {item.reason && <p className="mt-1 text-sm text-zinc-300">{item.reason}</p>}
          {!!matches.length && <p className="mt-1 text-xs text-amber-400">Bị ẩn theo: {matches.join(", ")}</p>}
        </div>
        <button className={`${secondary} shrink-0 px-3! ${direct ? "text-amber-400" : ""}`} disabled={busy}
          onClick={() => setPending({ item, blocked: direct, label })}>
          {direct ? <Check size={15} /> : <Ban size={15} />}{direct ? "Bỏ chặn" : "Chặn"}
        </button>
      </li>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Nhóm nội dung">
        {groups.map(tab => (
          <button key={tab.key} disabled={busy} aria-pressed={key === tab.key} onClick={() => {
            setGroup(tab); setFilter(""); notify(null);
          }} className={`flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${
            key === tab.key ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-white/10 bg-white/4 text-zinc-400 hover:border-white/30"}`}>
            <tab.Icon size={22} />
            <span className="text-sm font-semibold sm:text-base">{tab.label}</span>
            <span className="text-2xl font-bold tabular-nums text-white sm:ml-auto">{policy[tab.key].length}</span>
          </button>
        ))}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-white/10 bg-[#19191e] p-4 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Search className="text-amber-400" size={20} />
            {key === "movies" ? "Tra cứu phim trên KKPhim" : `Chọn ${label.toLowerCase()} để chặn`}</h2>
          {key === "movies" && <form onSubmit={search} className="flex flex-wrap gap-2">
            <select aria-label="Tìm theo" className={field} value={mode} disabled={busy} onChange={e => {
              setMode(e.target.value); setKeyword(""); setResults(null);
            }}>
              <option value="name">Tên phim</option><option value="slug">Slug</option>
            </select>
            <input className={`${field} flex-1 basis-36`} disabled={busy} required maxLength={100} aria-label="Từ khóa"
              placeholder={mode === "name" ? "Nhập tên phim…" : "Ví dụ: ngoai-kia-phan-1"} value={keyword}
              onChange={e => { setKeyword(e.target.value); setResults(null); }} />
            <button disabled={busy || !keyword.trim()} className={primary}>{busy && !pending ? "Đang tìm…" : "Tìm"}</button>
          </form>}
          {key === "movies" && results === null && <p className="mt-5 text-sm leading-6 text-zinc-400">
            Tra cứu cả phim đang bị ẩn. Slug là phần cuối của đường dẫn chi tiết phim, sau /phim/.</p>}
          {candidates && <ul className="mt-2 max-h-[32rem] overflow-y-auto">{candidates.map(item => row(item))}</ul>}
          {candidates?.length === 0 && <p className="py-6 text-center text-zinc-400">{key === "movies" ? "Không tìm thấy phim." : "Không còn mục nào để chọn."}</p>}
          {candidates === undefined && <p role="alert" className="text-amber-400">Chưa tải được danh mục. Hãy thử tải lại.</p>}
        </section>
        <section className="min-w-0 rounded-2xl border border-white/10 bg-[#19191e] p-4 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Ban className="text-amber-400" size={20} />{label} bị chặn trực tiếp</h2>
          <input type="search" aria-label="Lọc danh sách chặn" placeholder="Lọc theo tên, slug hoặc lý do…" className={`${field} w-full`}
            value={filter} onChange={e => setFilter(e.target.value)} />
          <ul className="mt-2 max-h-[32rem] overflow-y-auto">{visible.map(item => row(item, true))}</ul>
          {!visible.length && <div className="py-8 text-center text-sm text-zinc-400">
            <ShieldCheck size={34} className="mx-auto mb-3 text-zinc-500" />{filter ? "Không có kết quả phù hợp." : `Chưa chặn trực tiếp ${label.toLowerCase()} nào.`}
          </div>}
        </section>
      </div>
      {pending && <ConfirmChange pending={pending} close={() => setPending(null)} save={save} busy={busy} />}
    </>
  );
}

function AdminContent() {
  const [policy, setPolicy] = useState(null);
  const [options, setOptions] = useState({});
  const [notice, notify] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.allSettled([adminService.getPolicy(), adminService.getOptions("categories"), adminService.getOptions("countries")])
      .then(([data, categories, countries]) => {
        if (!active) return;
        if (data.status === "rejected") {
          notify({ error: true, text: data.reason.response?.data?.message || "Không thể tải danh sách chặn." });
          return;
        }
        setPolicy(data.value);
        setOptions({ categories: categories.value, countries: countries.value });
      });
    return () => { active = false; };
  }, [revision]);

  return (
    <main className="min-h-screen bg-[#101013] bg-linear-to-b from-[#211b18] via-[#101013] via-80 to-[#101013] px-4 pt-28 pb-16 text-zinc-100">
      <Helmet><title>Quản trị nội dung | PaoPhim</title><meta name="robots" content="noindex,nofollow" /></Helmet>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="border-l-4 border-amber-500 pl-3 text-2xl! font-bold sm:text-3xl!">Quản trị nội dung</h1>
            <p className="mt-3 text-sm text-zinc-400">Chọn một nhóm để quản lý. Số bên cạnh là số mục bị chặn trực tiếp.</p>
          </div>
          <button className={secondary} disabled={!policy && !notice} onClick={() => {
            notify(null); setPolicy(null); setRevision(value => value + 1);
          }}><RefreshCw size={16} />Tải lại</button>
        </div>
        {notice && <div role={notice.error ? "alert" : "status"} className={`flex justify-between gap-3 rounded-xl p-4 text-sm ${notice.error ? "bg-red-500/10 text-red-300" : "bg-emerald-500/10 text-emerald-300"}`}>
          <span className="min-w-0 break-words">{notice.text}</span>
          {policy && <button aria-label="Đóng thông báo" onClick={() => notify(null)}><X size={18} /></button>}
        </div>}
        {policy ? <Workspace policy={policy} options={options} update={setPolicy} notify={notify} /> :
          !notice && <p role="status">Đang tải danh sách chặn…</p>}
      </div>
    </main>
  );
}

export default function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/dang-nhap" state={{ from: "/admin" }} replace />;
  if (user?.role !== "admin") return <div className="min-h-screen bg-[#111114] pt-32 text-center text-white">
    Bạn không có quyền truy cập. <Link className="text-amber-400" to="/">Về trang chủ</Link>
  </div>;
  return <AdminContent />;
}
