import Link from 'next/link';

export const metadata = {
  title: '隐私政策 · 灵魂解码',
  description: '灵魂解码（aisoulcode.cn）如何收集、使用、存储与保护您的出生信息与报告数据。',
};

const sections: { title: string; body: string[] }[] = [
  {
    title: '一、我们收集哪些信息',
    body: [
      '1. 您主动填写的出生资料：出生日期、出生时间（可精确到分钟）、出生地点、性别。这些是本服务排盘与生成报告的必要输入。',
      '2. 账号信息：注册或登录时使用的邮箱地址、昵称，以及由 Supabase 认证服务保存的登录凭据（密码经哈希处理，我们无法查看明文）。',
      '3. 使用与安全记录：报告生成时间、生成结果的字数与状态、请求来源 IP（用于限流、排障与防止滥用），保存在服务器日志中。',
      '4. 浏览器本地数据：生成的报告正文、历史报告列表保存在您当前浏览器的 localStorage 中，不上传服务器（除生成请求本身外）。',
    ],
  },
  {
    title: '二、我们如何使用这些信息',
    body: [
      '1. 完成排盘计算并生成报告：八字、紫微斗数、人类图、西洋占星、五运六气与流年数据由本站引擎在服务器本地计算。',
      '2. 生成文字解读：排盘结果与您填写的出生资料会发送给第三方 AI 服务（DeepSeek API）用于撰写报告正文；请求按该服务商的服务条款处理，我们不在本地额外留存对话内容。',
      '3. 账号与邮件：注册验证邮件、密码重置邮件通过 Resend 邮件服务发送，仅使用您的邮箱地址。',
      '4. 安全与改进：日志用于排查故障、限制异常调用、统计生成成功率。我们不会将您的出生资料用于广告投放或出售给第三方。',
    ],
  },
  {
    title: '三、儿童与未成年人',
    body: [
      '本服务面向家长与成年人。为未满 14 周岁的孩子填写出生资料，须由监护人本人操作并同意本政策；监护人可随时要求删除孩子的资料与报告。',
      '报告中关于孩子的描述仅作亲子沟通与自我观察的参考，不构成对孩子能力、性格、学业或学校适配的判断依据。',
    ],
  },
  {
    title: '四、存储地点与保留期限',
    body: [
      '账号数据存储于 Supabase 托管的数据库中；报告正文存储在您自己的浏览器。',
      '账号数据保留至您申请注销；服务器日志保留不超过 90 天；浏览器中的报告在您清除站点数据后即被删除。',
    ],
  },
  {
    title: '五、您的权利',
    body: [
      '您可以要求查询、更正或删除您的账号数据与报告记录。请通过文末联系方式提出，我们将在 15 个工作日内处理。',
      '您也可以在浏览器设置中清除本站数据，即时删除本地保存的报告。',
    ],
  },
  {
    title: '六、Cookie 与本地存储',
    body: [
      '本站仅使用维持登录状态所必需的 Cookie 与 localStorage，不接入第三方广告或行为追踪脚本。',
    ],
  },
  {
    title: '七、政策更新与联系方式',
    body: [
      '本政策如有变更，会在站内公告并更新本页日期。',
      '联系渠道：微信公众号「光明喜舍」留言，或发送邮件至站点页脚公示的联系邮箱。',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="gradient-bg min-h-screen">
      <main className="mx-auto max-w-3xl px-5 py-16 pt-nav">
        <p className="text-xs tracking-[0.3em] text-[var(--text-tertiary)]">SOULCODE · PRIVACY</p>
        <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)]">隐私政策</h1>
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
          <Link href="/terms" className="text-[var(--text-accent)] hover:underline">用户协议 →</Link>
          <Link href="/" className="text-[var(--text-secondary)] hover:underline">返回首页</Link>
        </div>
      </main>
    </div>
  );
}
