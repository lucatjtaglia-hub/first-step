import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, BadgeInfo, ChartNoAxesColumnIncreasing, Plus, TrendingUp } from "lucide-react";

type Category = "ETFs" | "Bonds" | "Stocks";
type MarketAsset = { id: string; category: Category; ticker: string; name: string; price: number; dailyReturns: number[]; description: string };
type Holding = { assetId: string; invested: number };

const marketAssets: MarketAsset[] = [
  { id: "broad-market", category: "ETFs", ticker: "WIDE", name: "World Basket ETF", price: 102.4, dailyReturns: [-0.8, -0.2, 0.3, 0.1, 0.6, 0.2, -0.1, 0.4, 0.8, 0.5, 0.7, 0.3, 1.1, 1.4], description: "A pretend basket of companies from around the world." },
  { id: "green-energy", category: "ETFs", ticker: "SPRK", name: "Clean Energy ETF", price: 48.7, dailyReturns: [-1.4, -0.8, -0.2, 0.4, -0.5, 0.2, 0.9, 0.5, 0.1, 0.8, 1.2, 0.7, 1.0, 1.8], description: "A fictional fund focused on clean-energy companies." },
  { id: "gov-bond", category: "Bonds", ticker: "CALM", name: "Steady Government Bond", price: 99.2, dailyReturns: [0.1, 0.2, 0.1, 0.15, 0.1, 0.25, 0.2, 0.18, 0.3, 0.28, 0.32, 0.3, 0.4, 0.45], description: "A made-up government bond example with lower simulated swings." },
  { id: "green-bond", category: "Bonds", ticker: "LEAF", name: "Green Project Bond", price: 101.6, dailyReturns: [0.2, 0.1, 0.15, 0.2, 0.08, 0.25, 0.18, 0.3, 0.2, 0.24, 0.35, 0.28, 0.4, 0.5], description: "A fictional bond that helps explain fixed-income basics." },
  { id: "tech-stock", category: "Stocks", ticker: "BYTE", name: "ByteWorks", price: 76.3, dailyReturns: [-1.8, -1.1, -0.5, 0.2, -0.8, 0.4, 1.2, 0.7, 0.1, 1.1, 1.5, 0.9, 1.7, 2.2], description: "A fictional single-company share. One company means more concentrated risk." },
  { id: "coffee-stock", category: "Stocks", ticker: "BEAN", name: "Daily Grind Co.", price: 32.8, dailyReturns: [0.2, -0.6, 0.4, 0.1, -0.2, 0.5, -0.1, 0.8, 0.3, 0.7, 0.5, 1.0, 0.8, 1.3], description: "A fictional consumer brand share for practising portfolio basics." },
];

const categories: Category[] = ["ETFs", "Bonds", "Stocks"];
const formatEuro = (amount: number) => `€${amount.toLocaleString("en-IE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Investments({ onBack }: { onBack: () => void }) {
  const [category, setCategory] = useState<Category>("ETFs");
  const [selectedId, setSelectedId] = useState("broad-market");
  const [amount, setAmount] = useState(50);
  const [range, setRange] = useState<7 | 14>(14);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [notice, setNotice] = useState("");

  const selectedAsset = marketAssets.find(asset => asset.id === selectedId) ?? marketAssets[0];
  const visibleAssets = marketAssets.filter(asset => asset.category === category);
  const getReturn = (asset: MarketAsset, index: number) => asset.dailyReturns[asset.dailyReturns.length - range + index];
  const portfolioInvested = holdings.reduce((sum, holding) => sum + holding.invested, 0);
  const portfolioValue = holdings.reduce((sum, holding) => {
    const asset = marketAssets.find(item => item.id === holding.assetId)!;
    return sum + holding.invested * (1 + asset.dailyReturns[asset.dailyReturns.length - 1] / 100);
  }, 0);
  const hasHoldings = holdings.length > 0;
  const chartValues = useMemo(() => Array.from({ length: range }, (_, day) => {
    if (!hasHoldings) return getReturn(selectedAsset, day);
    return holdings.reduce((sum, holding) => {
      const asset = marketAssets.find(item => item.id === holding.assetId)!;
      return sum + holding.invested * (1 + getReturn(asset, day) / 100);
    }, 0);
  }), [range, hasHoldings, holdings, selectedAsset]);
  const chartMin = Math.min(...chartValues);
  const chartMax = Math.max(...chartValues);
  const chartWidth = 640;
  const chartHeight = 190;
  const points = chartValues.map((value, index) => {
    const x = 12 + index * (chartWidth - 24) / Math.max(chartValues.length - 1, 1);
    const y = chartHeight - 14 - ((value - chartMin) / Math.max(chartMax - chartMin, 0.001)) * (chartHeight - 32);
    return `${x},${y}`;
  }).join(" ");
  const returnAmount = portfolioValue - portfolioInvested;
  const returnPercent = portfolioInvested ? returnAmount / portfolioInvested * 100 : 0;

  const selectCategory = (next: Category) => {
    setCategory(next);
    const firstAsset = marketAssets.find(asset => asset.category === next)!;
    setSelectedId(firstAsset.id);
  };

  const addVirtualInvestment = () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return;
    setHoldings(items => {
      const existing = items.find(holding => holding.assetId === selectedAsset.id);
      if (existing) return items.map(holding => holding.assetId === selectedAsset.id ? { ...holding, invested: holding.invested + value } : holding);
      return [...items, { assetId: selectedAsset.id, invested: value }];
    });
    setNotice(`${formatEuro(value)} added to your virtual ${selectedAsset.ticker} position.`);
  };

  return <main className="min-h-screen bg-[#f3f7fc] px-4 py-6 pb-12 sm:px-6"><div className="mx-auto max-w-[900px]"><header className="mb-6 flex items-center justify-between"><button onClick={onBack} className="flex items-center gap-2 text-sm font-bold text-[#284276]"><ArrowLeft size={17}/> Dashboard</button><span className="rounded-full bg-[#e5f5ed] px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-[#168468]">FirstStep practice mode</span></header>
    <div className="mb-6"><p className="text-xs font-black uppercase tracking-widest text-[#168b70]">LEARN BY TRYING</p><h1 className="mt-2 text-3xl font-black tracking-tight text-[#142d66] sm:text-4xl">Investing, minus the real-money panic.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#71869c]">Explore ETFs, bonds and stocks, then build a pretend portfolio and watch its daily ups and downs.</p></div>
    <section className="rounded-[26px] bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap gap-2">{categories.map(item=><button key={item} onClick={()=>selectCategory(item)} className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${category===item?"bg-[#172d69] text-white":"bg-[#edf4fb] text-[#45627e] hover:bg-[#e2edf6]"}`}>{item}</button>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-2">{visibleAssets.map(asset=><button key={asset.id} onClick={()=>setSelectedId(asset.id)} className={`rounded-[20px] border p-4 text-left transition ${selectedId===asset.id?"border-[#168b70] bg-[#f0f8f3] ring-2 ring-[#d9efe3]":"border-[#e5edf5] bg-white hover:border-[#c9dbe9]"}`}><div className="flex items-center justify-between"><span className="text-xs font-black tracking-wider text-[#168468]">{asset.ticker}</span><span className="text-sm font-extrabold text-[#142d66]">{formatEuro(asset.price)}</span></div><h2 className="mt-2 font-black text-[#142d66]">{asset.name}</h2><p className="mt-1 text-xs leading-5 text-[#71869c]">{asset.description}</p></button>)}</div></section>
    <section className="mt-5 rounded-[26px] bg-[#172d69] p-5 text-white sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-xs font-bold uppercase tracking-wider text-[#c6ebd9]">{hasHoldings?"YOUR VIRTUAL PORTFOLIO":"DAILY SIMULATED PERFORMANCE"}</span><h2 className="mt-2 text-2xl font-black">{hasHoldings?formatEuro(portfolioValue):selectedAsset.name}</h2><p className="mt-1 text-xs text-white/65">{hasHoldings?`${formatEuro(portfolioInvested)} virtually invested`:`${selectedAsset.ticker} · fictional sample data`}</p></div><div className="flex gap-1 rounded-xl bg-white/10 p-1">{([7,14] as const).map(days=><button key={days} onClick={()=>setRange(days)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${range===days?"bg-white text-[#172d69]":"text-white/75"}`}>{days}D</button>)}</div></div><div className="mt-5 flex items-center gap-2 text-sm font-bold"><span className={`grid h-8 w-8 place-items-center rounded-full ${returnAmount>=0?"bg-[#d9f3e5] text-[#168468]":"bg-[#ffe5df] text-[#ad5142]"}`}>{returnAmount>=0?<TrendingUp size={16}/>:<ArrowDownLeft size={16}/>}</span>{hasHoldings?<><span>{returnAmount>=0?"+":""}{formatEuro(returnAmount)}</span><span className="text-xs text-white/65">({returnPercent>=0?"+":""}{returnPercent.toFixed(2)}%) over simulated period</span></>:<span className="text-xs text-white/70">Add a virtual position to see portfolio returns</span>}</div><div className="mt-5 rounded-2xl bg-white/5 p-3"><svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-48 w-full overflow-visible" role="img" aria-label={`${range} day simulated performance chart`}><line x1="10" y1="175" x2="630" y2="175" stroke="rgba(255,255,255,.2)" strokeDasharray="4 5"/><polyline points={points} fill="none" stroke="#55c998" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>{chartValues.map((value,index)=>{const x=12+index*(chartWidth-24)/Math.max(chartValues.length-1,1);const y=chartHeight-14-((value-chartMin)/Math.max(chartMax-chartMin,.001))*(chartHeight-32);return <circle key={index} cx={x} cy={y} r={index===chartValues.length-1?5:2.5} fill="#b8f1d2"/>;})}</svg><div className="mt-1 flex justify-between text-[10px] text-white/55"><span>{range} days ago</span><span>Today · daily sample points</span></div></div><p className="mt-3 text-[11px] leading-5 text-white/65"><BadgeInfo className="mr-1 inline" size={13}/>Each point is fictional simulated data, not a live quote or forecast.</p></section>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_.85fr]"><section className="rounded-[26px] bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><ChartNoAxesColumnIncreasing size={19} className="text-[#168b70]"/><h2 className="text-lg font-black text-[#142d66]">Build your virtual portfolio</h2></div><p className="mt-1 text-xs leading-5 text-[#71869c]">Choose a pretend amount. This never moves real money.</p><div className="mt-4 rounded-2xl bg-[#f4f8fc] p-4"><div className="flex items-center justify-between"><span className="text-sm font-extrabold text-[#284276]">{selectedAsset.ticker}</span><span className="text-xs text-[#71869c]">Simulated price {formatEuro(selectedAsset.price)}</span></div><label className="mt-4 block text-xs font-bold text-[#45627e]">Virtual amount to invest<input type="number" min="1" max="10000" step="1" value={amount} onChange={event=>setAmount(Number(event.target.value))} className="mt-2 h-12 w-full rounded-xl border border-[#dce7f1] bg-white px-4 text-sm font-bold text-[#142d66] outline-none focus:border-[#168b70]"/></label><p className="mt-2 text-[11px] text-[#8298ad]">About {(Number(amount||0)/selectedAsset.price).toFixed(3)} virtual units</p><button onClick={addVirtualInvestment} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172d69] text-sm font-extrabold text-white"><Plus size={17}/> Add virtual investment</button>{notice&&<p role="status" className="mt-3 text-xs font-bold text-[#168468]">{notice}</p>}</div></section><section className="rounded-[26px] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-lg font-black text-[#142d66]">Your holdings</h2><p className="mt-1 text-xs text-[#71869c]">{holdings.length?`${holdings.length} fictional position${holdings.length===1?"":"s"}`:"Your practice portfolio starts here."}</p></div><span className="text-2xl">🧪</span></div>{holdings.length===0?<div className="mt-4 rounded-2xl bg-[#f4f8fc] p-4 text-xs leading-5 text-[#71869c]">Pick an asset and add a virtual amount. No account, payment or real investment involved.</div>:<div className="mt-4 space-y-3">{holdings.map(holding=>{const asset=marketAssets.find(item=>item.id===holding.assetId)!;const value=holding.invested*(1+asset.dailyReturns[asset.dailyReturns.length-1]/100);return <div key={holding.assetId} className="rounded-2xl bg-[#f4f8fc] p-3"><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-extrabold text-[#284276]">{asset.ticker} · {asset.name}</p><p className="mt-1 text-[11px] text-[#71869c]">Invested {formatEuro(holding.invested)}</p></div><div className="text-right"><p className="text-sm font-black text-[#142d66]">{formatEuro(value)}</p><p className={`mt-1 text-[11px] font-bold ${value>=holding.invested?"text-[#168468]":"text-[#b65c42]"}`}>{value>=holding.invested?"+":""}{formatEuro(value-holding.invested)}</p></div></div></div>;})}</div>}</section></div>
    <p className="mt-5 rounded-2xl border border-[#dce7f1] bg-white p-4 text-[11px] leading-5 text-[#71869c]"><strong className="text-[#284276]">Learning simulator only.</strong> Instruments, prices and returns are invented for education. They are not real securities, live market data, investment advice or a promise of future performance. Investments can lose value.</p>
  </div></main>;
}
