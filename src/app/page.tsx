"use client";

import { useState } from "react";
import { calculateCzReplyProbability } from "@/lib/replyProbability";

export default function Home() {
  const [followers, setFollowers] = useState<number>(50000);
  const [isFemale, setIsFemale] = useState<boolean>(false);
  const [isBlueVerified, setIsBlueVerified] = useState<boolean>(true);
  const [hour, setHour] = useState<number>(14);
  const [isWeekend, setIsWeekend] = useState<boolean>(false);
  const [tweet, setTweet] = useState<string>("");

  const [probability, setProbability] = useState<number | null>(null);

  const [czLoading, setCzLoading] = useState(false);
  const [czError, setCzError] = useState<string | null>(null);
  const [czReply, setCzReply] = useState<string | null>(null);

  function calculateProbability() {
    const res = calculateCzReplyProbability({
      followers,
      isBlueVerified,
      isFemale,
      hour,
      isWeekend,
    });
    setProbability(res.probability);
  }

  async function predictCzReply() {
    setCzError(null);
    setCzReply(null);
    setCzLoading(true);
    try {
      const res = await fetch("http://8.159.141.123:5001/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: tweet || "帮我写一条推文回复。" }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.reply || data.error || `HTTP ${res.status}`);
      }
      setCzReply(data.reply || "");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "请求失败";
      setCzError(msg);
    } finally {
      setCzLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto w-full max-w-5xl px-6 py-12 md:py-16">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[var(--binance-yellow)]/20 ring-1 ring-[var(--binance-yellow)]/30 glow" />
            <h1 className="font-display text-4xl font-semibold tracking-tight">
              翻牌了么
            </h1>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-[var(--muted)]">
            输入你的推文信息，预测被 CZ 回复的概率；也可以直接预测 CZ
            可能会怎么回复。
          </p>
        </div>

        <div className="mt-6 glass glow rounded-2xl p-6">
          <div className="font-display text-lg font-semibold tracking-tight">
            数据洞察
          </div>
          <div className="mt-3 grid gap-3 text-sm leading-7 text-[var(--muted)]">
            <div>
              每天所有语系中 @cz_binance 的内容，平均值大约在 1500 条，而 CZ
              通常只回复 5 条左右的内容，通过对过去1年内CZ所有回复账号数据的分析，我们发现了明显的规律性：
            </div>
            <div>
              - 身份权重（Verified Status）：模型系数为 1.2898。在控制其他变量不变的情况下，蓝V将回复概率提升了
              3.63 倍，是当前算法环境下最显著的权重溢价因子。
            </div>
            <div>
              - 粉丝效应（Log-Followers）：粉丝数与回复率呈非线性相关。经对数化处理后，系数为 1.1130，意味着粉丝规模每实现一个数量级的增长，回复概率将产生
              3.04 倍 的阶跃提升。
            </div>
            <div>
              - 性别因素：账号性别（基于头像识别）存在明显倾向，基于安全考虑此处不做具体数据披露。
            </div>
            <div>- 模型捕捉到明显的周末负向偏差。需要设置设置衰减系数。</div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="glass glow rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight">
                预测被回复概率
              </h2>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[var(--muted)]">
                点击计算后显示
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4">
              <label className="grid gap-2">
                <span className="text-sm text-[var(--muted)]">粉丝数</span>
                <input
                  type="number"
                  min={0}
                  value={followers}
                  onChange={(e) => setFollowers(Number(e.target.value))}
                  className="h-11 rounded-xl border border-white/10 bg-black/40 px-4 text-sm outline-none ring-[var(--binance-yellow)]/40 focus:ring-2"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="grid gap-2">
                  <span className="text-sm text-[var(--muted)]">性别</span>
                  <select
                    value={isFemale ? "female" : "male"}
                    onChange={(e) => setIsFemale(e.target.value === "female")}
                    className="h-11 rounded-xl border border-white/10 bg-black/40 px-4 text-sm outline-none ring-[var(--binance-yellow)]/40 focus:ring-2"
                  >
                    <option value="male">男</option>
                    <option value="female">女</option>
                  </select>
                </label>

                <label className="grid gap-2">
                  <span className="text-sm text-[var(--muted)]">是否蓝V</span>
                  <select
                    value={isBlueVerified ? "yes" : "no"}
                    onChange={(e) => setIsBlueVerified(e.target.value === "yes")}
                    className="h-11 rounded-xl border border-white/10 bg-black/40 px-4 text-sm outline-none ring-[var(--binance-yellow)]/40 focus:ring-2"
                  >
                    <option value="no">否</option>
                    <option value="yes">是</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="grid gap-2">
                  <span className="text-sm text-[var(--muted)]">
                    几点发布（0-23）
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={hour}
                    onChange={(e) => setHour(Number(e.target.value))}
                    className="h-11 rounded-xl border border-white/10 bg-black/40 px-4 text-sm outline-none ring-[var(--binance-yellow)]/40 focus:ring-2"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-sm text-[var(--muted)]">是否周末</span>
                  <select
                    value={isWeekend ? "yes" : "no"}
                    onChange={(e) => setIsWeekend(e.target.value === "yes")}
                    className="h-11 rounded-xl border border-white/10 bg-black/40 px-4 text-sm outline-none ring-[var(--binance-yellow)]/40 focus:ring-2"
                  >
                    <option value="no">否</option>
                    <option value="yes">是</option>
                  </select>
                </label>
              </div>

              <label className="grid gap-2">
                <span className="text-sm text-[var(--muted)]">推文内容</span>
                <textarea
                  value={tweet}
                  onChange={(e) => setTweet(e.target.value)}
                  placeholder="推文正文（包括表情）"
                  className="min-h-[120px] resize-none rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none ring-[var(--binance-yellow)]/40 focus:ring-2"
                />
              </label>

              <button
                type="button"
                onClick={calculateProbability}
                className="mt-1 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[var(--binance-yellow)] px-4 text-sm font-semibold text-black transition-opacity hover:opacity-90"
              >
                计算概率
              </button>

              {probability === null ? (
                <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-5 text-center">
                  <div className="font-display text-sm tracking-wide text-[var(--muted)]">
                    计算结果
                  </div>
                  <div className="mt-2 font-display text-4xl font-semibold tracking-tight text-white/70">
                    -
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--binance-yellow)]/25 bg-black/35 px-4 py-5 text-center">
                  <div className="font-display text-sm tracking-wide text-[var(--muted)]">
                    预测被回复概率
                  </div>
                  <div className="mt-2 font-display text-6xl font-semibold tracking-tight text-[var(--binance-yellow)]">
                    {(probability * 100).toFixed(2)}%
                  </div>
                  <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[var(--binance-yellow)]"
                      style={{ width: `${Math.max(0, Math.min(100, probability * 100))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="glass glow rounded-2xl p-6">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              预测CZ回复文案
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              点击按钮调用后端接口，生成一条更接近 CZ 推特风格的简洁回复。
            </p>

            <button
              type="button"
              onClick={predictCzReply}
              disabled={czLoading}
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[var(--binance-yellow)] px-4 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {czLoading ? "预测中..." : "预测CZ回复文案"}
            </button>

            <div className="mt-5 grid gap-3">
              {czError ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {czError}
                </div>
              ) : null}

              {czReply ? (
                <div className="rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm leading-7">
                  {czReply}
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-center">
                  <div className="font-display text-sm tracking-wide text-[var(--muted)]">
                    生成结果
                  </div>
                  <div className="mt-2 font-display text-3xl font-semibold tracking-tight text-white/70">
                    -
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 text-xs text-[var(--muted)]">
          © {new Date().getFullYear()} 翻牌了么
        </div>
      </div>
    </div>
  );
}
