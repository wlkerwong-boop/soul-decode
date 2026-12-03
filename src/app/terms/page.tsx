import Link from 'next/link';

export const metadata = {
  title: '用户协议 · 灵魂解码',
  description: '灵魂解码（aisoulcode.cn）服务条款：服务性质、账号规则、内容使用与免责说明。',
};

const sections: { title: string; body: string[] }[] = [
  {
    title: '一、服务性质',
    body: [
      '灵魂解码提供的是基于传统命理与人格体系（八字、紫微斗数、人类图、西洋占星、五运六气）的自我观察工具。报告由系统排盘数据与 AI 文字生成共同构成。',
      '本服务不提供医疗、心理诊断、法律、投资、婚姻或教育决策建议，也不预测命运、寿命或具体事件，不得作为择校、分班、录用、保险定价等决策依据。',
      '命理是自我观察的地图，不是判决书。报告内容与您的实际经历不符时，请以本人真实体验为准。',
    ],
  },
  {
    title: '二、账号与使用规则',
    body: [
      '1. 请使用真实邮箱注册并妥善保管密码；账号仅限本人使用，不得转售、出借或用于代他人批量生成报告牟利。',
      '2. 不得绕过页面限制直接调用接口、批量抓取、压测或以自动化方式刷取报告；违者我们可限制或停用账号。',
      '3. 为他人（含家人、朋友）生成报告，须先取得本人同意；为未成年人生成，须取得监护人同意。',
    ],
  },
  {
    title: '三、内容与知识产权',
    body: [
      '站点界面、排盘算法与图表归本站所有。为您生成的报告文本供您个人阅读、保存与私下分享；未经许可不得用于训练模型、汇编出版或商业转载。',
      'AI 生成的文字可能存在不准确或与事实不符之处，请您自行核对，本站不对解读内容的准确性作保证。',
    ],
  },
  {
    title: '四、费用',
    body: [
      '当前阶段本站以邀请测试与免费体验为主，尚未开通在线支付。今后如开通付费服务，会在站内明确公示价格、服务范围与退款规则后再行收费。',
    ],
  },
  {
    title: '五、服务可用性与免责',
    body: [
      '报告生成依赖第三方 AI 服务与邮件服务，可能因对方限流、故障或网络原因中断；出现中断时您可重试，本站不承担由此产生的间接损失。',
      '本站会尽力保障数据准确与服务稳定，但不对排盘结果的“准确性”“有效性”作出超出传统命理范畴的承诺。',
    ],
  },
  {
    title: '六、数据与隐私',
    body: [
      '我们如何收集、使用与保护您的出生资料与报告，见《隐私政策》。注册即表示您已阅读并同意该政策。',
    ],
  },
  {
    title: '七、协议变更与适用法律',
    body: [
      '本协议如有变更，将在站内公告；变更后继续使用视为接受新版本。',
      '本协议适用中华人民共和国法律。争议优先协商解决，协商不成提交服务提供者所在地有管辖权的人民法院。',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="gradient-bg min-h-screen">
      <main className="mx-auto max-w-3xl px-5 py-16 pt-nav">
        <p className="text-xs tracking-[0.3em] text-[var(--text-tertiary)]">SOULCODE · TERMS</p>
        <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)]">用户协议</h1>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">生效日期：2026-12-03　·　适用站点：aisoulcode.cn</p>

        <div className="mt-8 space-y-7 text-sm leading-7 text-[var(--text-secondary)]">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-base font-semibold text-[var(--text-primary)]">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mb-2">{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-10 flex gap-4 text-xs">
          <Link href="/privacy" className="text-[var(--text-accent)] hover:underline">隐私政策 →</Link>
          <Link href="/" className="text-[var(--text-secondary)] hover:underline">返回首页</Link>
        </div>
      </main>
    </div>
  );
}
