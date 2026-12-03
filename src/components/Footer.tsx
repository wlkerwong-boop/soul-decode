export default function Footer() {
  return (
    <footer className="border-t border-[var(--border-color)] py-8 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] mb-3">灵魂解码</h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li><a href="/" className="hover:text-[var(--text-accent)] transition-colors">首页</a></li>
              <li><a href="/master-report" className="hover:text-[var(--text-accent)] transition-colors">人生总览</a></li>
              <li><a href="/human-design" className="hover:text-[var(--text-accent)] transition-colors">人类图排盘</a></li>
              <li><a href="/daily" className="hover:text-[var(--text-accent)] transition-colors">每日运势</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] mb-3">深度探索</h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li><a href="/compatibility" className="hover:text-[var(--text-accent)] transition-colors">❤️ 关系合盘</a></li>
              <li><a href="/mbti" className="hover:text-[var(--text-accent)] transition-colors">MBTI性格</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] mb-3">关于我们</h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>八字 + 人类图 + 占星 + 紫微 + 五运六气</li>
              <li>七系统AI深度融合解读</li>
              <li>HD 排盘结果与 Jovian 认证版一致</li>
              <li>大理 · 银桥</li>
              <li><a href="/privacy" className="hover:text-[var(--text-accent)] transition-colors">隐私政策</a>　·　<a href="/terms" className="hover:text-[var(--text-accent)] transition-colors">用户协议</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] mb-3">联系</h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>微信公众号：光明喜舍</li>
              <li>小红书：@光明喜舍</li>
              <li>抖音：@光明喜舍</li>
            </ul>
          </div>
          {/* ── R5: 家族站点 ── */}
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] mb-3">🏠 家族站点</h4>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li><a href="https://www.stella-aiedu.com" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-accent)] transition-colors">Stella 教育智囊 →</a></li>
              <li><a href="https://jianjixueyuan.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--text-accent)] transition-colors">见己学园 →</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--border-color)] pt-6 text-center">
          <p className="text-sm text-[var(--text-secondary)]">灵魂解码 · 用AI看见真实的自己</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1 opacity-60">
            出生信息用于排盘及生成报告；报告可能保存在当前浏览器，请勿在公用设备留存
          </p>
          {/* 备案号占位：下证后取消 hidden 类即可显示 */}
          <p className="text-xs text-[var(--text-tertiary)] mt-1 hidden">
            ICP备案号：待下证后填入
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-2 opacity-40">
            © 2026 光明喜舍
          </p>
        </div>
      </div>
    </footer>
  );
}
