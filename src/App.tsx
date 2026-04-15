// @ts-nocheck
import { useState } from 'react';
import { 
  Camera, 
  CheckCircle2, 
  Lock,
  Image as ImageIcon,
  ArrowLeft,
  MapPin,
  Tag,
  FileText,
  Sparkles,
  Search
} from 'lucide-react';

// 【Firebase 正式上線套件】
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, orderBy } from "firebase/firestore";

// --- Firebase 連線設定 ---
const firebaseConfig = {
  apiKey: "AIzaSyAdKV4Z2JDCJThIr3vOQHUaldjdHhZ-xxxx", // 請確保此處為您複製的完整金鑰
  authDomain: "stepstone-wishlist.firebaseapp.com",
  projectId: "stepstone-wishlist",
  storageBucket: "stepstone-wishlist.firebasestorage.app",
  messagingSenderId: "34073383768",
  appId: "1:34073383768:web:a9d05d529321f6450b4b2d", 
  measurementId: "G-2J9F33H4CP"
};

// 初始化 Firebase
let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase 初始化失敗:", error);
}

// --- 門市與 LINE 社群連結常數 ---
const STORES = [
  "淡水店", "重南店", "新竹店", "員林店", "嘉義店", 
  "中壢生活館", "中壢旗艦店", "台中旗艦店", 
  "士林店", "許昌店", "桃園中華店", "汐科店"
];

const CATEGORIES = [
  "圖書類", "文具類", "玩具類", "生活用品類", "3C類", "食品類", "其他"
];

const STORE_LINE_LINKS = {
  "重南店": "https://line.me/ti/g2/y9GR2dqIfE8l2GKeeubrP0t38zhG1ieN3kW0kg?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "許昌店": "https://line.me/ti/g2/QP8xGMGTGoNWi8miqgZ7uc9PUGokyOASdNG7rg?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "士林店": "https://line.me/ti/g2/osPiU1rSihA6ISayQt25gssCcJgNuJ08kV80Pw?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "淡水店": "https://line.me/ti/g2/QbBdAoWwhgNiiv8e9ABLPPOBeJ4lrDWflLEVog?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "汐科店": "https://line.me/ti/g2/dpcjDRwYmik8EQ4_QCpW9VGS1YVtSASpaAakgQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "中壢旗艦店": "https://line.me/ti/g2/ZfmJPD09cBhXZxbi72PtFJ_oh3CUZHdtMw0RuQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "桃園中華店": "https://line.me/ti/g2/8kijTTftGF4Wqcul1idh34g4j90XiI083Rz1vQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "新竹店": "https://line.me/ti/g2/LhXZzHY45zZOZO1Kzl7k6WO8CcUaLu35q25MiA?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "台中旗艦店": "https://line.me/ti/g2/tXqLbyFSGfCs6RR5hGqVM5LGYsM1u0WSrtPEuw?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "員林店": "https://line.me/ti/g2/7rnRIEHW8lSqWz9kNVBXZ7LcVvDKUc0HkpOqWA?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "嘉義店": "https://line.me/ti/g2/_3frw_KhSSj-HHUWeMtb6FYZPuqK00ykBoW69Q?utm_source=invitation&utm_medium=link_copy&utm_campaign=default",
  "中壢生活館": "https://line.me/ti/g2/ZfmJPD09cBhXZxbi72PtFJ_oh3CUZHdtMw0RuQ?utm_source=invitation&utm_medium=link_copy&utm_campaign=default" 
};

// 管理者密碼
const ADMIN_PASSWORD = "84809668"; 

export default function App() {
  const [view, setView] = useState('form'); 
  const [submissions, setSubmissions] = useState([]);
  const [submittedStore, setSubmittedStore] = useState(''); 
  const [formData, setFormData] = useState({ store: '', category: '', itemName: '', imagePreview: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file && file.size < 5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, imagePreview: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.store || !formData.category || !formData.itemName.trim()) return alert('請填寫完整資訊');
    
    setIsSubmitting(true);
    const newDoc = { 
      ...formData, 
      date: new Date().toLocaleString('zh-TW'), 
      timestamp: Date.now() 
    };

    try {
      if (db) {
        await addDoc(collection(db, "wishlists"), newDoc);
        setSubmittedStore(formData.store);
        setView('success');
        setFormData({ store: '', category: '', itemName: '', imagePreview: null });
      }
    } catch (err) {
      console.error(err);
      alert('資料庫寫入失敗，請確認 Firebase Rules 已開啟。');
    }
    setIsSubmitting(false);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setView('admin-dashboard');
      fetchData();
    } else {
      setLoginError('密碼錯誤');
    }
  };

  const fetchData = async () => {
    if (db) {
      try {
        const q = query(collection(db, "wishlists"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);
        const data = [];
        querySnapshot.forEach((doc) => {
          const docData = doc.data();
          data.push({ 
            id: doc.id, 
            ...docData
          });
        });
        setSubmissions(data);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // --- 畫面渲染 ---
  if (view === 'form') {
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex flex-col font-sans selection:bg-green-200">
        {/* 優化 1: 帶有漸層與圓角陰影的精緻 Header */}
        <header className="bg-gradient-to-r from-[#166534] to-[#15803d] text-white pt-8 pb-12 px-4 shadow-lg rounded-b-[2.5rem] relative z-0">
          <div className="max-w-md mx-auto text-center">
            <div className="inline-flex items-center justify-center bg-white/20 p-3 rounded-2xl mb-3 backdrop-blur-sm">
              <Search size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-black tracking-widest text-white mb-2 drop-shadow-md">
              墊腳石 尋寶任務板
            </h1>
            <p className="text-green-50 text-sm font-medium opacity-90">
              全台店長出動，為您尋找心儀好物
            </p>
          </div>
        </header>

        {/* 優化 5: 運用負邊距 (-mt-8) 創造卡片浮出的立體層次感 */}
        <main className="flex-1 max-w-md w-full mx-auto p-4 -mt-8 relative z-10 space-y-6 mb-8">
          <div className="bg-white p-7 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            
            <form onSubmit={handleSubmit} className="space-y-7">
              {/* 優化 2 & 4: 左側對齊、加入圖示、加入 Focus 發光效果 */}
              <div className="space-y-3">
                <label className="flex items-center text-[15px] font-bold text-gray-800">
                  <MapPin size={18} className="mr-2 text-[#166534]" />
                  1. 您常逛的門市
                </label>
                <div className="relative">
                  <select 
                    name="store" 
                    onChange={handleInputChange} 
                    value={formData.store} 
                    className="w-full p-3.5 bg-gray-50 border border-gray-200 text-gray-700 rounded-2xl appearance-none focus:bg-white focus:border-[#166534] focus:ring-4 focus:ring-green-500/10 outline-none transition-all duration-200 font-medium"
                  >
                    <option value="" disabled>請選擇門市...</option>
                    {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <label className="flex items-center text-[15px] font-bold text-gray-800">
                  <Tag size={18} className="mr-2 text-[#166534]" />
                  2. 許願商品分類
                </label>
                {/* 優化 3: 膠囊型態按鈕，選中時呈現品牌立體感 */}
                <div className="flex flex-wrap gap-2.5">
                  {CATEGORIES.map(c => (
                    <button 
                      type="button" 
                      key={c} 
                      onClick={() => setFormData({...formData, category: c})}
                      className={`
                        px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 border
                        ${formData.category === c 
                          ? 'bg-[#166534] text-white border-[#166534] shadow-md transform scale-[1.02]' 
                          : 'bg-white text-gray-600 border-gray-200 hover:border-[#166534]/30 hover:bg-green-50/50'
                        }
                      `}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center text-[15px] font-bold text-gray-800">
                  <FileText size={18} className="mr-2 text-[#166534]" />
                  3. 商品名稱或描述
                </label>
                <textarea 
                  name="itemName" 
                  value={formData.itemName} 
                  onChange={handleInputChange} 
                  rows={3} 
                  className="w-full p-4 bg-gray-50 border border-gray-200 text-gray-800 rounded-2xl resize-none focus:bg-white focus:border-[#166534] focus:ring-4 focus:ring-green-500/10 outline-none transition-all duration-200 placeholder:text-gray-400" 
                  placeholder="例如：Pentel Orenznero 0.3mm 自動鉛筆 黑色..."
                ></textarea>
              </div>
              
              <div className="space-y-3">
                <label className="flex items-center text-[15px] font-bold text-gray-800">
                  <Camera size={18} className="mr-2 text-[#166534]" />
                  4. 附上圖片 (選填)
                </label>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="camera" />
                <label 
                  htmlFor="camera" 
                  className={`
                    w-full flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200
                    ${formData.imagePreview 
                      ? 'border-[#166534]/30 bg-green-50/30' 
                      : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300'
                    }
                  `}
                >
                  {formData.imagePreview ? (
                    <div className="relative group">
                      <img src={formData.imagePreview} className="max-h-40 rounded-xl object-contain shadow-sm" alt="preview" />
                      <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                         <p className="text-white text-sm font-bold flex items-center"><Camera size={16} className="mr-1"/> 重新上傳</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-3">
                        <Camera size={24} className="text-gray-400" />
                      </div>
                      <span className="text-sm text-gray-500 font-medium">點擊拍照或上傳圖片</span>
                      <span className="text-xs text-gray-400 mt-1">尋寶成功率大提升！</span>
                    </>
                  )}
                </label>
              </div>

              {/* 終極優化: 超強視覺引導的送出按鈕 */}
              <button 
                type="submit" 
                disabled={isSubmitting} 
                className={`
                  w-full py-4 rounded-2xl font-bold text-lg text-white shadow-[0_8px_20px_-6px_rgba(22,163,74,0.4)] transition-all duration-200 flex items-center justify-center
                  ${isSubmitting 
                    ? 'bg-gray-400 cursor-not-allowed shadow-none' 
                    : 'bg-gradient-to-r from-[#166534] to-[#15803d] hover:from-[#14532d] hover:to-[#166534] active:scale-[0.98]'
                  }
                `}
              >
                {isSubmitting ? (
                  <span className="flex items-center">送出中 <Sparkles size={18} className="ml-2 animate-pulse" /></span>
                ) : (
                  <span className="flex items-center">送出許願任務 <Sparkles size={18} className="ml-2" /></span>
                )}
              </button>
            </form>
          </div>
          
          <div className="text-center">
            <button onClick={() => setView('admin-login')} className="inline-flex items-center justify-center text-xs text-gray-400 hover:text-gray-600 font-medium transition-colors">
              <Lock size={12} className="mr-1" /> 門市後台入口
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (view === 'success') {
    const lineLink = STORE_LINE_LINKS[submittedStore];
    return (
      <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 text-center">
        <div className="bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-sm w-full transform transition-all duration-500 animate-in fade-in zoom-in-95">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
             <CheckCircle2 size={40} className="text-[#166534]" />
          </div>
          <h2 className="text-2xl font-black text-gray-800 mb-3">許願任務已建檔！</h2>
          <p className="text-gray-600 mb-8 leading-relaxed text-sm">
            我們已經收到您的任務。<br/>
            請務必加入專屬社群，店長尋寶成功後將於群內第一時間通知您喔！
          </p>
          {lineLink ? (
            <a href={lineLink} target="_blank" rel="noreferrer" className="flex items-center justify-center w-full py-4 bg-[#06C755] text-white rounded-2xl font-bold text-lg hover:bg-[#05b04b] active:scale-[0.98] transition-all shadow-[0_8px_20px_-6px_rgba(6,199,85,0.4)] mb-6">
              加入 {submittedStore} LINE 社群
            </a>
          ) : (
            <div className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold mb-6">
              {submittedStore} LINE 社群建置中
            </div>
          )}
          <button onClick={() => setView('form')} className="text-gray-400 text-sm font-medium hover:text-gray-600 transition-colors">
            返回填寫下一筆
          </button>
        </div>
      </div>
    );
  }

  // --- 後台畫面保持極簡風格即可 ---
  if (view === 'admin-login') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <form onSubmit={handleAdminLogin} className="bg-white p-8 rounded-3xl w-full max-w-sm shadow-2xl">
          <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center justify-center">
            <Lock size={24} className="mr-2 text-gray-400"/> 後台登入
          </h2>
          {loginError && <p className="text-red-500 text-sm mb-4 text-center bg-red-50 py-2 rounded-lg">{loginError}</p>}
          <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl mb-6 outline-none focus:border-gray-400 focus:bg-white transition-colors text-center tracking-widest font-bold" placeholder="請輸入門市密碼" />
          <button type="submit" className="w-full py-4 bg-gray-800 text-white rounded-xl font-bold hover:bg-black transition-colors active:scale-95">登入系統</button>
          <button type="button" onClick={() => setView('form')} className="w-full mt-4 py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors">返回前台</button>
        </form>
      </div>
    );
  }

  if (view === 'admin-dashboard') {
    return (
      <div className="min-h-screen bg-gray-100 p-4 font-sans">
        <header className="flex justify-between items-center mb-6 max-w-5xl mx-auto pt-4">
          <button onClick={() => setView('form')} className="flex items-center text-sm font-bold text-gray-500 hover:text-gray-800 bg-white px-4 py-2 rounded-full shadow-sm transition-all"><ArrowLeft size={16} className="mr-1"/>返回前台</button>
          <h1 className="font-black text-xl text-gray-800">總任務清單 <span className="text-[#166534] bg-green-100 px-3 py-1 rounded-full text-sm ml-2">{submissions.length}</span></h1>
        </header>
        <div className="max-w-5xl mx-auto space-y-4 pb-10">
          <button onClick={fetchData} className="w-full py-4 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-2xl font-bold shadow-sm transition-all flex items-center justify-center">
            重新載入最新資料
          </button>
          <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-5 font-bold text-gray-500 border-b whitespace-nowrap">時間</th>
                    <th className="p-5 font-bold text-gray-500 border-b whitespace-nowrap">門市</th>
                    <th className="p-5 font-bold text-gray-500 border-b min-w-[200px]">品名與詳情</th>
                    <th className="p-5 font-bold text-gray-500 border-b text-center whitespace-nowrap">圖片參考</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {submissions.map((s: any) => (
                    <tr key={s.id} className="hover:bg-green-50/50 transition-colors">
                      <td className="p-5 text-xs text-gray-400 font-medium">{s.date}</td>
                      <td className="p-5 font-black text-[#166534] whitespace-nowrap">{s.store}</td>
                      <td className="p-5">
                        <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md font-bold mb-1 mr-2">{s.category}</span>
                        <div className="text-gray-800 font-medium leading-relaxed">{s.itemName}</div>
                      </td>
                      <td className="p-5 text-center">
                        {s.imagePreview ? (
                          <div className="relative group inline-block">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                              <ImageIcon size={20} className="text-blue-500" />
                            </div>
                            <div className="absolute hidden group-hover:block z-50 bg-white border border-gray-100 p-2 rounded-2xl shadow-2xl right-0 top-full mt-2">
                               <img src={s.imagePreview} className="max-w-[250px] rounded-xl" alt="user upload" />
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-300 font-bold">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {submissions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-10 text-center text-gray-400 font-medium">目前還沒有許願資料喔！</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
