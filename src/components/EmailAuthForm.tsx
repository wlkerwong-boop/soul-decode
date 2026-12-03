'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import {
  isValidEmail,
  normalizeEmail,
  validateRegistration,
} from '@/lib/email-auth';

interface EmailAuthFormProps {
  mode: 'login' | 'register';
}

export default function EmailAuthForm({ mode }: EmailAuthFormProps) {
  const router = useRouter();
  // 登录/注册成功后回跳的页面（仅允许站内路径，防止外链跳转；测试环境 /staging 下自动带前缀）
  const getNext = () => {
    if (typeof window === 'undefined') return null;
    const base = window.location.pathname.startsWith('/staging') ? '/staging' : '';
    const next = new URLSearchParams(window.location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//')) return next;
    return base ? base + '/my' : null;
  };
  const {
    login,
    register,
    resendVerification,
    isLoggedIn,
    isConfigured,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verified') === '1') setNotice('邮箱验证成功，您已安全登录');
    if (params.get('error') === 'verification') setError('验证链接无效或已过期，请重新注册或重发邮件');
    if (params.get('error') === 'config') setError('登录服务尚未完成配置');
  }, []);

  useEffect(() => {
    if (isLoggedIn && !awaitingVerification) router.replace(getNext() || '/my');
  }, [awaitingVerification, isLoggedIn, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'register' && !agreed) {
      setError('请先阅读并同意《用户协议》与《隐私政策》');
      return;
    }

    if (!isValidEmail(email)) {
      setError('请输入有效的邮箱地址');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }
    if (mode === 'register') {
      const validationError = validateRegistration({
        email,
        password,
        confirmPassword,
        nickname,
      });
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setLoading(true);
    const result = mode === 'login'
      ? await login(email, password)
      : await register(email, password, nickname);
    setLoading(false);

    if (!result.ok) {
      setError(result.message || '操作失败，请稍后重试');
      return;
    }
    if (result.requiresEmailVerification) {
      setAwaitingVerification(true);
      setNotice(`验证邮件已发送至 ${normalizeEmail(email)}，请点击邮件中的链接完成注册`);
      return;
    }
    router.push(getNext() || '/my');
  };

  const handleResend = async () => {
    setLoading(true);
    setError('');
    const result = await resendVerification(email);
    setLoading(false);
    if (result.ok) setNotice('验证邮件已重新发送，请检查收件箱和垃圾邮件目录');
    else setError(result.message || '邮件发送失败，请稍后重试');
  };

  const isRegister = mode === 'register';

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">{isRegister ? '🌱' : '🔮'}</div>
        <h1 className="text-3xl font-bold mb-2">
          {isRegister ? '注册灵魂解码' : '登录灵魂解码'}
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {isRegister
            ? '使用您的常用邮箱创建账号，保存报告与成长档案'
            : '欢迎回来，查看您的个人档案与历史报告'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="card-jade p-6 md:p-8 space-y-5"
        style={{ background: 'var(--bg-card)' }}
      >
        {!isConfigured && (
          <div className="text-sm text-amber-700 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
            登录服务尚未配置，暂时无法提交
          </div>
        )}

        {isRegister && (
          <div>
            <label className="block text-sm font-medium mb-1.5" htmlFor="nickname">昵称</label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="2-20 个字符"
              maxLength={20}
              autoComplete="nickname"
              className="input-jade"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="email">邮箱</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError('');
            }}
            placeholder="QQ、Gmail、Outlook、163 等邮箱"
            autoComplete="email"
            className="input-jade"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="password">密码</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError('');
            }}
            placeholder={isRegister ? '至少 8 位，同时包含字母和数字' : '请输入密码'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            className="input-jade"
            required
          />
          {!isRegister && (
            <div className="flex justify-end -mt-1">
              <a
                href={`${typeof window !== 'undefined' && window.location.pathname.startsWith('/staging') ? '/staging' : ''}/auth/forgot`}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-accent)] transition-colors"
              >
                忘记密码？
              </a>
            </div>
          )}
        </div>

        {isRegister && (
          <div>
            <label className="block text-sm font-medium mb-1.5" htmlFor="confirm-password">确认密码</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setError('');
              }}
              placeholder="请再次输入密码"
              autoComplete="new-password"
              className="input-jade"
              required
            />
          </div>
        )}

        {isRegister && !awaitingVerification && (
          <label className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-[var(--text-accent)]"
            />
            <span>
              我已阅读并同意
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[var(--text-accent)] hover:underline">《用户协议》</a>
              与
              <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[var(--text-accent)] hover:underline">《隐私政策》</a>
              ；为孩子填写出生资料时，我确认已取得监护人同意。
            </span>
          </label>
        )}

        {error && (
          <div role="alert" className="text-sm leading-relaxed text-red-500 bg-red-500/5 border border-red-500/15 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        {notice && (
          <div aria-live="polite" className="text-sm leading-relaxed text-[var(--text-accent)] bg-[var(--bg-highlight)] border border-[var(--border-accent)] rounded-lg px-3 py-2">
            {notice}
          </div>
        )}

        {awaitingVerification ? (
          <button type="button" onClick={handleResend} disabled={loading} className="btn-jade">
            {loading ? '发送中…' : '重新发送验证邮件'}
          </button>
        ) : (
          <button type="submit" disabled={loading || !isConfigured || (isRegister && !agreed)} className="btn-jade">
            {loading ? '处理中…' : isRegister ? '注册并发送验证邮件' : '登录'}
          </button>
        )}
      </form>

      <a
        href="/master-report"
        className="mt-4 flex items-center justify-center w-full rounded-xl border border-[var(--border-accent)] bg-[var(--bg-highlight)] px-5 py-3 text-sm font-semibold text-[var(--text-accent)] hover:opacity-90 transition-opacity"
      >
        ✦ 先体验人生总览（注册后保存到账号）
      </a>

      <div className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        {isRegister ? (
          <>已有账号？<a href="/auth/login" className="text-[var(--text-accent)] font-medium hover:underline">直接登录</a></>
        ) : (
          <>还没有账号？<a href="/auth/register" className="text-[var(--text-accent)] font-medium hover:underline">立即注册</a></>
        )}
      </div>
    </div>
  );
}
