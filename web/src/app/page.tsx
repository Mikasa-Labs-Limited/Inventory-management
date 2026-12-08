"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  Bell, Boxes, ChevronDown, CircleDollarSign, ClipboardList,
  LayoutDashboard, Menu, Package, Plus, Search, Settings,
  ShoppingCart, SlidersHorizontal, Store, TrendingDown,
  TrendingUp, Truck, Users, X,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Product = { id:number; name:string; sku:string; category:string; stock:number; unit:string; price:number; status:"In stock"|"Low stock"|"Out of stock"; supplier:string };

const products: Product[] = [
  { id:1, name:"Wireless Keyboard", sku:"EL-2048", category:"Electronics", stock:148, unit:"pcs", price:45, status:"In stock", supplier:"TechSource" },
  { id:2, name:"Ergonomic Chair", sku:"FU-1082", category:"Furniture", stock:24, unit:"pcs", price:189, status:"Low stock", supplier:"ComfortCo" },
  { id:3, name:"USB-C Hub 7-in-1", sku:"EL-3156", category:"Electronics", stock:86, unit:"pcs", price:59, status:"In stock", supplier:"TechSource" },
  { id:4, name:"A5 Notebook Set", sku:"ST-4421", category:"Stationery", stock:0, unit:"packs", price:12, status:"Out of stock", supplier:"PaperMart" },
  { id:5, name:"Desk Lamp", sku:"OF-2093", category:"Office", stock:42, unit:"pcs", price:34, status:"In stock", supplier:"BrightWorks" },
  { id:6, name:"Premium Backpack", sku:"AC-1834", category:"Accessories", stock:17, unit:"pcs", price:72, status:"Low stock", supplier:"UrbanGear" },
];

const chartData = [
  { month:"Jul", stock:5400, sales:3200 }, { month:"Aug", stock:6100, sales:3900 },
  { month:"Sep", stock:5800, sales:3600 }, { month:"Oct", stock:7200, sales:4800 },
  { month:"Nov", stock:6900, sales:5100 }, { month:"Dec", stock:8200, sales:5900 },
];

const nav = [
  { label:"Overview", icon:LayoutDashboard, active:true },
  { label:"Inventory", icon:Boxes },
  { label:"Orders", icon:ShoppingCart, badge:"8" },
  { label:"Suppliers", icon:Truck },
  { label:"Customers", icon:Users },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [modal, setModal] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const filtered = useMemo(() => products.filter(p =>
    (category === "All categories" || p.category === category) &&
    `${p.name} ${p.sku} ${p.supplier}`.toLowerCase().includes(query.toLowerCase())
  ), [query, category]);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebar ? "open" : ""}`}>
        <div className="brand">
          <Image src="/mikasa-logo.png" alt="Mikasa Labs" width={170} height={68} className="brand-logo" />
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          <p className="nav-heading">WORKSPACE</p>
          {nav.map((item) => (
            <button className={`nav-item ${item.active ? "active" : ""}`} key={item.label}>
              <item.icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
              {item.badge && <b className="nav-badge">{item.badge}</b>}
            </button>
          ))}
          <p className="nav-heading tools-heading">TOOLS</p>
          <button className="nav-item"><ClipboardList size={18} /><span>Reports</span></button>
          <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
        </nav>
        <div className="profile">
          <div className="avatar">PM</div>
          <div><strong>Purity M.</strong><span>Administrator</span></div>
          <ChevronDown size={16} />
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebar(!sidebar)} aria-label="Toggle menu"><Menu size={20} /></button>
          <div className="global-search"><Search size={17} /><input placeholder="Search anything..." /></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Bell size={18} /><span /></button>
            <button className="primary-button" onClick={() => setModal(true)}><Plus size={17} /> Add product</button>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div><p className="eyebrow">MONDAY, DECEMBER 8</p><h1>Inventory overview</h1></div>
            <button className="period-button">Last 6 months <ChevronDown size={15} /></button>
          </div>

          <div className="stats-grid">
            <StatCard title="Total products" value="1,284" change="+12.5%" icon={Package} tone="blue" />
            <StatCard title="Stock value" value="$248.8K" change="+8.2%" icon={CircleDollarSign} tone="cyan" />
            <StatCard title="Low stock" value="23" change="Needs attention" icon={TrendingDown} tone="amber" />
            <StatCard title="Out of stock" value="8" change="-3 this week" icon={Store} tone="red" />
          </div>

          <div className="analytics-grid">
            <div className="panel chart-panel">
              <div className="panel-header"><div><h2>Inventory analytics</h2><p>Stock value and movement</p></div><button className="more-button">•••</button></div>
              <div className="chart-legend"><span><i className="legend-blue" /> Stock value</span><span><i className="legend-cyan" /> Sales</span></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top:8, right:8, left:-18, bottom:0 }}>
                    <defs>
                      <linearGradient id="stock" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1767df" stopOpacity={0.22}/><stop offset="100%" stopColor="#1767df" stopOpacity={0}/></linearGradient>
                      <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#31c9d8" stopOpacity={0.16}/><stop offset="100%" stopColor="#31c9d8" stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf1f6" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill:"#98a2b3", fontSize:12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill:"#98a2b3", fontSize:12 }} />
                    <Tooltip contentStyle={{ border:"0", borderRadius:"10px", boxShadow:"0 8px 30px rgba(20,40,80,.12)" }} />
                    <Area type="monotone" dataKey="stock" stroke="#1767df" strokeWidth={2.5} fill="url(#stock)" />
                    <Area type="monotone" dataKey="sales" stroke="#31c9d8" strokeWidth={2} fill="url(#sales)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel activity-panel">
              <div className="panel-header"><div><h2>Recent activity</h2><p>Latest stock movements</p></div></div>
              <Activity title="Stock received" meta="Wireless Keyboard · +120 pcs" time="12 min" tone="blue" />
              <Activity title="Low stock alert" meta="Ergonomic Chair · 24 pcs left" time="1 hr" tone="amber" />
              <Activity title="Order dispatched" meta="Order #INV-2084 · 18 items" time="3 hrs" tone="cyan" />
              <Activity title="Stock adjusted" meta="Desk Lamp · -5 pcs" time="5 hrs" tone="purple" />
              <button className="view-all">View all activity <TrendingUp size={15}/></button>
            </div>
          </div>

          <div className="panel table-panel">
            <div className="table-toolbar">
              <div><h2>Product inventory</h2><p>{filtered.length} products found</p></div>
              <div className="table-actions">
                <div className="table-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products..." /></div>
                <select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filter category">
                  <option>All categories</option><option>Electronics</option><option>Furniture</option><option>Stationery</option><option>Office</option><option>Accessories</option>
                </select>
                <button className="filter-button" aria-label="More filters"><SlidersHorizontal size={17}/></button>
              </div>
            </div>
            <div className="table-scroll">
              <table>
                <thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>STOCK</th><th>UNIT PRICE</th><th>STATUS</th><th></th></tr></thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td><div className="product-cell"><div className={`product-thumb thumb-${p.category.toLowerCase()}`}>{p.name.charAt(0)}</div><div><strong>{p.name}</strong><span>{p.supplier}</span></div></div></td>
                      <td className="mono">{p.sku}</td><td>{p.category}</td><td><strong>{p.stock}</strong> <span className="unit">{p.unit}</span></td>
                      <td><strong>${p.price.toFixed(2)}</strong></td>
                      <td><span className={`status ${p.status.toLowerCase().replaceAll(" ","-")}`}><i />{p.status}</span></td>
                      <td><button className="row-menu">•••</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing 1–{filtered.length} of 1,284 products</span><div><button disabled>Previous</button><button className="page-active">1</button><button>2</button><button>3</button><button>Next</button></div></div>
          </div>
        </section>
      </main>

      {modal && (
        <div className="modal-backdrop" onMouseDown={() => setModal(false)}>
          <div className="modal" onMouseDown={e=>e.stopPropagation()}>
            <div className="modal-header"><div><h2>Add new product</h2><p>Create a product in your inventory</p></div><button onClick={()=>setModal(false)} aria-label="Close"><X size={19}/></button></div>
            <form onSubmit={e=>{e.preventDefault();setModal(false)}} className="product-form">
              <label>Product name<input required placeholder="e.g. Wireless Mouse" /></label>
              <div className="form-row"><label>SKU<input required placeholder="EL-0000" /></label><label>Category<select><option>Electronics</option><option>Furniture</option><option>Office</option></select></label></div>
              <div className="form-row"><label>Opening stock<input required type="number" min="0" placeholder="0" /></label><label>Unit price<input required type="number" min="0" step="0.01" placeholder="$0.00" /></label></div>
              <div className="modal-actions"><button type="button" onClick={()=>setModal(false)} className="cancel-button">Cancel</button><button type="submit" className="primary-button">Add product</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, change, icon:Icon, tone }: {title:string;value:string;change:string;icon:typeof Package;tone:string}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-copy"><span>{title}</span><strong>{value}</strong><small className={tone === "red" || tone === "amber" ? "warning" : ""}>{tone==="amber" ? "" : <TrendingUp size={12}/>} {change}</small></div></div>;
}
function Activity({title,meta,time,tone}:{title:string;meta:string;time:string;tone:string}) {
  return <div className="activity-row"><div className={`activity-dot ${tone}`}><span /></div><div><strong>{title}</strong><p>{meta}</p></div><time>{time}</time></div>;
}
