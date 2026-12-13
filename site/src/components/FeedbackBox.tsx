import { useState } from 'react';

interface FeedbackBoxProps {
  currentPath?: string;
  lang?: 'ko' | 'en';
}

const TEXT = {
  ko: {
    title: '피드백 보내기',
    placeholder: '개선되면 좋을 점, 불편한 점, 오타 등을 적어주세요.',
    copy: '내용 복사', copied: '복사했어요. GitHub에서 붙여넣고 검토해 주세요.',
    failed: '복사하지 못했어요. 입력한 내용을 직접 선택해 복사해 주세요.',
    button: 'GitHub 이슈 열기 ↗',
    hint: '내용을 복사해 새 이슈에 붙여넣으세요. 게시하면 공개되므로 개인정보와 비밀 키는 빼 주세요.',
  },
  en: {
    title: 'Send feedback',
    placeholder: 'Share improvements, friction points, or typo reports.',
    copy: 'Copy feedback', copied: 'Copied. Paste and review your feedback on GitHub.',
    failed: 'Copy failed. Select and copy the text manually.',
    button: 'Open GitHub issue ↗',
    hint: 'Copy and paste your feedback into a new issue. Published issues are public. Leave out personal details and secrets.',
  },
} as const;

export default function FeedbackBox({ currentPath = '', lang = 'ko' }: FeedbackBoxProps) {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const t = TEXT[lang];
  async function copyFeedback() {
    try {
      await navigator.clipboard.writeText([currentPath, message].filter(Boolean).join('\n\n'));
      setStatus(t.copied);
    } catch {
      setStatus(t.failed);
    }
  }

  return (
    <section className="mt-10 rounded-xl border border-border bg-surface/40 p-4">
      <h3 className="mb-2 text-sm font-bold text-white">{t.title}</h3>
      <textarea
        aria-label={t.title}
        className="min-h-24 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-base text-white placeholder:text-text-secondary focus:border-primary focus:outline-none"
        placeholder={t.placeholder}
        value={message}
        onChange={(e) => { setMessage(e.target.value); setStatus(''); }}
      />
      <p className="mt-2 text-sm text-text-secondary">{t.hint}</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button type="button" disabled={!message.trim()} onClick={copyFeedback}
          className="rounded-lg bg-primary px-4 py-3 text-sm font-bold text-background disabled:opacity-50">
          {t.copy}
        </button>
        <a href="https://github.com/curogom/choorai/issues/new?labels=feedback"
          target="_blank" rel="noopener noreferrer" className="py-3 text-sm font-bold text-primary underline">
          {t.button}
        </a>
      </div>
      <p role="status" className="mt-2 text-sm text-white">{status}</p>
    </section>
  );
}
