'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  KeyRound,
  TrendingUp,
  Sparkles,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  SlidersHorizontal,
  ShoppingBag,
  Video,
  MessageSquare,
  AtSign,
  X
} from 'lucide-react';

interface Product {
  itemId: string;
  name: string;
  price: number;
  sales: number;
  rating: number;
  commissionPercent: number;
  estCommissionVnd: number;
  imageUrl: string;
  productLink: string;
  offerLink: string;
  shopName: string;
  affScore: number;
}

interface AIAnalysis {
  targetAudience: string;
  uspHighlights: string[];
  winRateNote: string;
  bestChannels: string[];
  facebookGroupPost: string;
  shortVideoScript: string;
  threadsCaption: string;
}

const DEMO_PRODUCTS: Product[] = [
  {
    itemId: '2489102341',
    name: 'Giá đỡ Laptop & Máy tính bảng hợp kim nhôm xoay 360 độ tản nhiệt gấp gọn tiện lợi',
    price: 189000,
    sales: 4820,
    rating: 4.9,
    commissionPercent: 14.5,
    estCommissionVnd: 27405,
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&q=80',
    productLink: 'https://shopee.vn',
    offerLink: 'https://shope.ee/demo-laptop-stand',
    shopName: 'Baseus Official Flagship',
    affScore: 96,
  },
  {
    itemId: '2489102342',
    name: 'Đèn treo màn hình máy tính bảo vệ mắt chống chói 3 chế độ ánh sáng điều khiển cảm ứng',
    price: 259000,
    sales: 3150,
    rating: 4.9,
    commissionPercent: 12.0,
    estCommissionVnd: 31080,
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=300&q=80',
    productLink: 'https://shopee.vn',
    offerLink: 'https://shope.ee/demo-screenbar',
    shopName: 'TechSetup Store VN',
    affScore: 92,
  },
  {
    itemId: '2489102343',
    name: 'Máy hút bụi cầm tay không dây mini lực hút mạnh 15000Pa sạc Type-C vệ sinh bàn phím ô tô',
    price: 215000,
    sales: 6400,
    rating: 4.8,
    commissionPercent: 10.5,
    estCommissionVnd: 22575,
    imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=300&q=80',
    productLink: 'https://shopee.vn',
    offerLink: 'https://shope.ee/demo-mini-vacuum',
    shopName: 'Gia Dụng Thông Minh Mall',
    affScore: 89,
  },
  {
    itemId: '2489102344',
    name: 'Hộp đựng dây cáp điện ổ cắm đa năng chống bụi an toàn tối giản cho bàn làm việc',
    price: 75000,
    sales: 2900,
    rating: 4.9,
    commissionPercent: 16.0,
    estCommissionVnd: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=300&q=80',
    productLink: 'https://shopee.vn',
    offerLink: 'https://shope.ee/demo-cable-box',
    shopName: 'Decor Nhà Cửa Xinh',
    affScore: 84,
  }
];

export default function ShopeeAffiliateDashboard() {
  const [appId, setAppId] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showConfig, setShowConfig] = useState(true);
  const [savedToast, setSavedToast] = useState(false);

  const [keyword, setKeyword] = useState('phụ kiện bàn làm việc');
  const [sortType, setSortType] = useState('2');
  const [minSales, setMinSales] = useState(500);
  const [minComm, setMinComm] = useState(5);

  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysis | null>(null);
  const [analysisError, setAnalysisError] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const savedAppId = localStorage.getItem('shopee_app_id') || '';
    const savedSecret = localStorage.getItem('shopee_secret_key') || '';
    const savedGemini = localStorage.getItem('gemini_api_key') || '';
    setAppId(savedAppId);
    setSecretKey(savedSecret);
    setGeminiApiKey(savedGemini);
    if (savedAppId && savedSecret) {
      setShowConfig(false);
    }
  }, []);

  const handleSaveKeys = () => {
    localStorage.setItem('shopee_app_id', appId.trim());
    localStorage.setItem('shopee_secret_key', secretKey.trim());
    localStorage.setItem('gemini_api_key', geminiApiKey.trim());
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const fetchShopeeProducts = async () => {
    setErrorMsg('');
    if (!appId.trim() || !secretKey.trim()) {
      setErrorMsg('Bạn chưa nhập Shopee AppID & Secret Key. Hãy điền key phía trên hoặc dùng Dữ liệu Demo.');
      setShowConfig(true);
      return;
    }

    setLoadingProducts(true);
    try {
      const res = await fetch('/api/shopee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appId: appId.trim(),
          secretKey: secretKey.trim(),
          keyword: keyword.trim(),
          sortType: Number(sortType),
          limit: 30
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể lấy dữ liệu từ Shopee.');
      }

      setProducts(data.products);
      setIsDemoMode(false);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleAnalyzeProduct = async (product: Product) => {
    setSelectedProduct(product);
    setAnalysisResult(null);
    setAnalysisError('');

    if (!geminiApiKey.trim()) {
      setAnalysisError('Vui lòng nhập Gemini API Key ở mục Cấu hình phía trên để AI phân tích và viết bài đăng.');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          geminiApiKey: geminiApiKey.trim(),
          product
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Lỗi phân tích AI.');
      }

      setAnalysisResult(data.analysis);
    } catch (err: any) {
      setAnalysisError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const filteredProducts = products.filter(
    (p) => p.sales >= minSales && p.commissionPercent >= minComm
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-orange-600 text-white p-2 rounded-lg shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-slate-900">
                Shopee Aff <span className="text-orange-600">Radar & AI</span>
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Quét sản phẩm cầu lớn • Chấm điểm hoa hồng • Tự động viết kịch bản Affiliate
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isDemoMode && (
              <span className="text-xs font-medium bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                Đang xem dữ liệu mẫu
              </span>
            )}
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 transition"
            >
              <KeyRound className="w-4 h-4 text-orange-600" />
              <span>Cấu hình API Keys</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {showConfig && (
          <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-orange-600" />
                <h2 className="font-semibold text-base">
                  Kết nối Shopee Affiliate Open API & Gemini AI
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Key được lưu cục bộ trên trình duyệt của bạn (localStorage)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shopee Affiliate AppID
                </label>
                <input
                  type="text"
                  value={appId}
                  onChange={(e) => setAppId(e.target.value)}
                  placeholder="Ví dụ: 1734567890"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shopee Affiliate Secret Key
                </label>
                <input
                  type="password"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="Nhập chuỗi Secret Key..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Google Gemini API Key (Để phân tích & viết bài)
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Lấy AppID & Secret Key tại <code className="bg-slate-100 px-1.5 py-0.5 rounded">affiliate.shopee.vn → Open API</code>. Lấy Gemini Key miễn phí tại <code className="bg-slate-100 px-1.5 py-0.5 rounded">aistudio.google.com</code>.
              </p>
              <div className="flex items-center gap-2">
                {savedToast && (
                  <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                    <Check className="w-4 h-4" /> Đã lưu cấu hình!
                  </span>
                )}
                <button
                  onClick={handleSaveKeys}
                  className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition"
                >
                  Lưu Key
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchShopeeProducts()}
                placeholder="Nhập từ khóa ngách (vd: đồ gia dụng, phụ kiện setup, máy xay...)"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={sortType}
                onChange={(e) => setSortType(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="2">Sắp xếp: Bán chạy nhất (Cầu lớn)</option>
                <option value="5">Sắp xếp: Hoa hồng cao nhất</option>
                <option value="1">Sắp xếp: Liên quan nhất</option>
              </select>
            </div>

            <div className="md:col-span-4 flex gap-2">
              <button
                onClick={fetchShopeeProducts}
                disabled={loadingProducts}
                className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-medium text-sm px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition shadow-sm"
              >
                {loadingProducts ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang quét Shopee...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Quét dữ liệu thật</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setProducts(DEMO_PRODUCTS);
                  setIsDemoMode(true);
                  setErrorMsg('');
                }}
                title="Nạp lại dữ liệu mẫu để test"
                className="px-3 py-2.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                Demo
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-slate-100 text-sm">
            <div className="flex items-center gap-2 text-slate-600 font-medium">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <span>Bộ lọc chất lượng:</span>
            </div>

            <label className="flex items-center gap-2">
              <span className="text-slate-600 text-xs">Lượt bán tối thiểu:</span>
              <input
                type="number"
                value={minSales}
                onChange={(e) => setMinSales(Number(e.target.value))}
                className="w-24 px-2.5 py-1 text-xs border border-slate-300 rounded-md"
              />
            </label>

            <label className="flex items-center gap-2">
              <span className="text-slate-600 text-xs">Hoa hồng tối thiểu (%):</span>
              <input
                type="number"
                value={minComm}
                onChange={(e) => setMinComm(Number(e.target.value))}
                className="w-20 px-2.5 py-1 text-xs border border-slate-300 rounded-md"
              />
            </label>

            <div className="ml-auto text-xs text-slate-500">
              Hiển thị <strong className="text-slate-900">{filteredProducts.length}</strong> sản phẩm đạt chuẩn
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Sản phẩm & Shop</th>
                  <th className="py-3.5 px-4 text-right">Giá bán</th>
                  <th className="py-3.5 px-4 text-right">Lượt bán</th>
                  <th className="py-3.5 px-4 text-right">Hoa hồng dự kiến</th>
                  <th className="py-3.5 px-4 text-center">Aff Score</th>
                  <th className="py-3.5 px-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      Không có sản phẩm nào khớp với bộ lọc hiện tại. Hãy giảm ngưỡng Lượt bán hoặc % Hoa hồng.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((item) => (
                    <tr key={item.itemId} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="flex items-start gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 line-clamp-2 leading-snug">
                              {item.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                              <span>{item.shopName}</span>
                              <span>•</span>
                              <span className="text-amber-600 font-medium">★ {item.rating}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-medium text-slate-800 whitespace-nowrap">
                        {item.price.toLocaleString('vi-VN')} ₫
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                          {item.sales.toLocaleString('vi-VN')} đã bán
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="font-bold text-emerald-600">
                          +{item.estCommissionVnd.toLocaleString('vi-VN')} ₫
                        </div>
                        <div className="text-xs text-slate-500">
                          Tỷ lệ: {item.commissionPercent}%
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold text-xs ${
                            item.affScore >= 90
                              ? 'bg-emerald-100 text-emerald-800 ring-2 ring-emerald-500/30'
                              : item.affScore >= 75
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.affScore}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => copyToClipboard(item.offerLink, `link-${item.itemId}`)}
                            title="Copy Link Affiliate"
                            className="p-2 text-slate-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg border border-slate-200 transition"
                          >
                            {copiedField === `link-${item.itemId}` ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            onClick={() => handleAnalyzeProduct(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-orange-600 text-white text-xs font-medium rounded-lg transition shadow-sm"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Phân tích & Viết bài</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-slate-900">Chiến lược Affiliate AI</h3>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex gap-4 p-4 rounded-xl bg-orange-50/60 border border-orange-200/80">
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  className="w-16 h-16 rounded-lg object-cover border border-orange-200 shrink-0"
                />
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="font-semibold text-sm text-slate-900 line-clamp-2">
                    {selectedProduct.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-semibold text-slate-700">
                      Giá: {selectedProduct.price.toLocaleString('vi-VN')} ₫
                    </span>
                    <span className="text-emerald-700 font-bold">
                      Hoa hồng: +{selectedProduct.estCommissionVnd.toLocaleString('vi-VN')} ₫ ({selectedProduct.commissionPercent}%)
                    </span>
                  </div>
                  <div className="pt-1 flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={selectedProduct.offerLink}
                      className="text-xs bg-white border border-orange-200 rounded px-2 py-1 flex-1 text-slate-600"
                    />
                    <button
                      onClick={() => copyToClipboard(selectedProduct.offerLink, 'drawer-link')}
                      className="text-xs font-medium px-2.5 py-1 bg-orange-600 text-white rounded hover:bg-orange-700 flex items-center gap-1"
                    >
                      {copiedField === 'drawer-link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Link Aff</span>
                    </button>
                  </div>
                </div>
              </div>

              {analyzing && (
                <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
                  <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
                  <p className="text-sm font-medium text-slate-700">
                    Gemini AI đang phân tích insight khách hàng & viết kịch bản đăng bài...
                  </p>
                </div>
              )}

              {analysisError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Không thể phân tích sản phẩm</p>
                    <p className="text-xs mt-1">{analysisError}</p>
                  </div>
                </div>
              )}

              {analysisResult && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        1. Chân dung khách hàng mục tiêu
                      </h4>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {analysisResult.targetAudience}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        2. Điểm ăn tiền (USP) & Lưu ý chốt đơn
                      </h4>
                      <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                        {analysisResult.uspHighlights.map((usp, idx) => (
                          <li key={idx}>{usp}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg mt-2">
                        <strong>Lưu ý chuyển đổi:</strong> {analysisResult.winRateNote}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900">
                      3. Mẫu bài đăng Affiliate sẵn sàng sử dụng
                    </h4>

                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="bg-blue-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-blue-800 font-semibold text-xs">
                          <MessageSquare className="w-4 h-4" />
                          <span>Bài đăng Seeding / Review Hội nhóm Facebook</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(analysisResult.facebookGroupPost, 'fb-post')}
                          className="text-xs font-medium text-blue-700 hover:text-blue-900 flex items-center gap-1"
                        >
                          {copiedField === 'fb-post' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedField === 'fb-post' ? 'Đã copy' : 'Copy bài'}</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed bg-white">
                        {analysisResult.facebookGroupPost}
                      </pre>
                    </div>

                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="bg-rose-50/80 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-rose-800 font-semibold text-xs">
                          <Video className="w-4 h-4" />
                          <span>Kịch bản Video 30s (TikTok / Reels / Shopee Video)</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(analysisResult.shortVideoScript, 'video-script')}
                          className="text-xs font-medium text-rose-700 hover:text-rose-900 flex items-center gap-1"
                        >
                          {copiedField === 'video-script' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedField === 'video-script' ? 'Đã copy' : 'Copy kịch bản'}</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed bg-white">
                        {analysisResult.shortVideoScript}
                      </pre>
                    </div>

                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                          <AtSign className="w-4 h-4" />
                          <span>Caption ngắn Threads</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(analysisResult.threadsCaption, 'threads-cap')}
                          className="text-xs font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1"
                        >
                          {copiedField === 'threads-cap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedField === 'threads-cap' ? 'Đã copy' : 'Copy caption'}</span>
                        </button>
                      </div>
                      <pre className="p-4 text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed bg-white">
                        {analysisResult.threadsCaption}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
