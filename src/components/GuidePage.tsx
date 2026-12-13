import { Compass, GraduationCap, Lightbulb, Maximize2, QrCode, Sparkles, User } from 'lucide-react';
import { Navbar } from './Navbar';

interface GuidePageProps {
  totalAids: number;
  onNavigate: (hash: string) => void;
}

export function GuidePage({ totalAids, onNavigate }: GuidePageProps) {
  return (
    <div className="min-h-screen flex flex-col math-grid-bg">
      <Navbar
        active="guide"
        onNavigate={onNavigate}
        onSearchSubmit={(q) =>
          onNavigate(q.trim() ? `#/search?q=${encodeURIComponent(q.trim())}` : '#/grade/10')
        }
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
            <Sparkles className="w-3.5 h-3.5" />
            關於杰出數材
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">
            為台灣高中數學現場打造的原生互動教具館
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            本站目前收錄 {totalAids} 款純原生 HTML5 互動教具與數學遊戲，不需安裝軟體、不需登入帳號，對齊 108 課綱年級、單元與子單元，讓老師在教室 50 分鐘內 10 秒開演，學生在手機上也能隨時探索。
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">老師課堂演示三步驟</h2>
            <ul className="text-xs text-slate-600 space-y-2 leading-relaxed list-disc pl-4">
              <li>
                <strong>10 秒開演</strong>：從「教具館」左側選擇年級與單元，點擊卡片進入獨立頁面。
              </li>
              <li>
                <strong>善用 POE 提問法</strong>：先按下右上角「全螢幕」投影，請學生<em>預測</em>變化，再操作驗證並引導<em>解釋</em>。
              </li>
              <li>
                <strong>全班手機同步玩</strong>：點擊頂部「QR Code」放大投影，全班免登入直接掃描操作。
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">學生自主探索建議</h2>
            <ul className="text-xs text-slate-600 space-y-2 leading-relaxed list-disc pl-4">
              <li>
                <strong>先動手拉、再看結論</strong>：拖曳圖形上的控制點與滑桿，觀察公式與圖形如何同步改變。
              </li>
              <li>
                <strong>卡關時打開「教學資訊」</strong>：點擊右上角「教學資訊」抽屜，可查看對應課綱代碼與操作引導。
              </li>
              <li>
                <strong>注意手機直／橫向標示</strong>：卡片右下角標示了最適合直拿或橫拿操作的方向。
              </li>
            </ul>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            本站教具核心設計心法
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <strong className="text-slate-900 block mb-1">能用造型表達，就不用文字</strong>
              以色碼、虛實線與幾何結構取代冗長說明，一眼看見數學關係。
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <strong className="text-slate-900 block mb-1">能用動畫表達，就不用文字解釋因果</strong>
              用可控的平滑形變與拼接呈現推導過程，隨時可暫停提問。
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <strong className="text-slate-900 block mb-1">能由機關直接回饋，就不額外增加狀態欄</strong>
              讓圖形本體發光、吸附與就近標註，降低認知負荷。
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <strong className="text-slate-900 block mb-1">保留探索樂趣與合作推理空間</strong>
              不強制說教、不直接劇透定理，把發現的驚喜留給師生對話。
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <QrCode className="w-4 h-4 text-indigo-500" /> 內建離線 QR Code
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Maximize2 className="w-4 h-4 text-indigo-500" /> 支援一鍵全螢幕投影
            </span>
            <button
              type="button"
              onClick={() => onNavigate('#/grade/10')}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              <Compass className="w-4 h-4" />
              從高一開始逛
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
