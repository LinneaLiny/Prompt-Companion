import React, { useState, useCallback } from 'react';
import { DOMAINS, getSuggestions, REVISION_BUTTONS } from './suggestions';
import { generatePrompt, revisePrompt } from './api';

const API_BASE = 'http://localhost:3000';

function SuggestionDropdown({ label, template, options, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="px-2.5 py-1 rounded-md text-xs bg-slate-200 text-slate-700 hover:bg-slate-300"
      >
        {label} ▾
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute left-0 top-full mt-0.5 z-20 py-1 rounded-md bg-white border border-slate-200 shadow-lg min-w-[120px]">
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onSelect(opt);
                  setOpen(false);
                }}
                className="block w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function App() {
  const [domain, setDomain] = useState('video');
  const [userText, setUserText] = useState('');
  const [step, setStep] = useState('input'); // 'input' | 'preview'
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [insertError, setInsertError] = useState('');

  const suggestions = getSuggestions(domain);

  const appendToText = useCallback((template, option) => {
    const toAdd = option ? `${template}${option}` : template;
    setUserText((prev) => (prev ? prev + ' ' + toAdd : toAdd));
  }, []);

  const handleGenerate = useCallback(async () => {
    setError('');
    setLoading(true);
    let pageUrl = null;
    try {
      const [tab] = await new Promise((resolve) =>
        chrome.tabs.query({ active: true, currentWindow: true }, resolve)
      );
      pageUrl = tab?.url || null;
    } catch (_) {}
    try {
      const res = await generatePrompt(API_BASE, {
        domain,
        user_text: userText,
        page_url: pageUrl,
      });
      setResult(res);
      setStep('preview');
    } catch (e) {
      setError(e.message || '生成失败，请检查后端是否运行在 localhost:3000');
    } finally {
      setLoading(false);
    }
  }, [domain, userText]);

  const handleRevise = useCallback(
    async (revisionIntent) => {
      if (!result?.prompt) return;
      setError('');
      setLoading(true);
      try {
        const res = await revisePrompt(API_BASE, {
          domain,
          prompt: result.prompt,
          revision_intent: revisionIntent,
        });
        setResult(res);
      } catch (e) {
        setError(e.message || '修订失败');
      } finally {
        setLoading(false);
      }
    },
    [domain, result]
  );

  const handleCopy = useCallback(() => {
    if (!result?.prompt) return;
    navigator.clipboard.writeText(result.prompt);
    setInsertError('');
  }, [result]);

  const handleInsert = useCallback(() => {
    if (!result?.prompt) return;
    setInsertError('');
    chrome.runtime.sendMessage({ type: 'INSERT_PROMPT', prompt: result.prompt }, (response) => {
      if (chrome.runtime.lastError) {
        setInsertError('扩展通信失败');
        navigator.clipboard.writeText(result.prompt);
        return;
      }
      if (response?.ok) {
        setInsertError('');
      } else {
        setInsertError(response?.error || '未找到可插入的输入框');
        navigator.clipboard.writeText(result.prompt);
      }
    });
  }, [result]);

  const backToInput = useCallback(() => {
    setStep('input');
    setResult(null);
    setError('');
    setInsertError('');
  }, []);

  if (step === 'preview' && result) {
    const revisionButtons = REVISION_BUTTONS[domain] || REVISION_BUTTONS.other;
    return (
      <div className="flex flex-col h-full min-h-[480px] bg-slate-50 text-slate-800">
        <header className="px-3 py-2 border-b border-slate-200 bg-white flex items-center justify-between">
          <span className="font-medium text-slate-700">预览与操作</span>
          <button
            type="button"
            onClick={backToInput}
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            返回编辑
          </button>
        </header>
        <div className="flex-1 overflow-auto p-3 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">生成结果</label>
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {result.prompt}
            </div>
          </div>
          {result.negative_prompt && (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">负向提示（可选）</label>
              <div className="rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-600 whitespace-pre-wrap">
                {result.negative_prompt}
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">一键优化</label>
            <div className="flex flex-wrap gap-2">
              {revisionButtons.map((intent) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() => handleRevise(intent)}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-200 text-slate-700 hover:bg-slate-300 disabled:opacity-50"
                >
                  {intent}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {insertError && (
            <p className="text-sm text-amber-700">
              {insertError}（已复制到剪贴板）
            </p>
          )}
        </div>
        <footer className="p-3 border-t border-slate-200 bg-white flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 py-2 rounded-lg bg-slate-700 text-white text-sm font-medium hover:bg-slate-800"
          >
            复制
          </button>
          <button
            type="button"
            onClick={handleInsert}
            className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
          >
            插入到页面
          </button>
        </footer>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-[480px] bg-slate-50 text-slate-800">
      <header className="px-3 py-2 border-b border-slate-200 bg-white">
        <h1 className="text-sm font-semibold text-slate-800">Prompt Companion</h1>
      </header>
      <div className="flex-1 overflow-auto p-3 space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">创作类型</label>
          <div className="flex flex-wrap gap-1.5">
            {DOMAINS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDomain(d)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${
                  domain === d
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                {d === 'video' ? '视频' : d === 'image' ? '图像' : d === 'writing' ? '写作' : d === 'code' ? '代码' : '其他'}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">
            描述你想创作的内容（支持中文）
          </label>
          <textarea
            value={userText}
            onChange={(e) => setUserText(e.target.value)}
            placeholder="例如：一只在森林里奔跑的鹿，傍晚阳光..."
            className="w-full min-h-[100px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            rows={4}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">智能建议</label>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s) =>
              s.options?.length ? (
                <SuggestionDropdown
                  key={s.label}
                  label={s.label}
                  template={s.template}
                  options={s.options}
                  onSelect={(opt) => appendToText(s.template, opt)}
                />
              ) : (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => appendToText(s.template)}
                  className="px-2.5 py-1 rounded-md text-xs bg-slate-200 text-slate-700 hover:bg-slate-300"
                >
                  {s.label}
                </button>
              )
            )}
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
      <footer className="p-3 border-t border-slate-200 bg-white">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? '生成中…' : '生成提示词'}
        </button>
      </footer>
    </div>
  );
}

export default App;
