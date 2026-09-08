import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Check,
  Plus,
  X,
  Loader2,
  Image as ImageIcon,
  Music,
  Quote,
  Calendar,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { api } from '@/lib/api';
import {
  Button,
  Input,
  TextArea,
  Select,
  GlassCard,
  MoodSelector,
} from '@/components/ui';
import {
  CATEGORIES,
  DEFAULT_QUESTIONS,
  MOODS,
  MOOD_EMOJIS,
} from '@/types';
import type { Page } from '@/navigation';

interface QuestionItem {
  text: string;
  isCustom: boolean;
  answer: string;
}

const STEPS = ['Memory', 'Details', 'Unlock Date', 'Questions'];

export function CreateCapsulePage({
  onNavigate,
}: {
  onNavigate: (page: Page, capsuleId?: string) => void;
}) {
  const [step, setStep] = useState(0);

  // Step 1: Memory
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [mood, setMood] = useState('');
  const [category, setCategory] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [location, setLocation] = useState('');

  // Step 2: Details
  const [photoUrl, setPhotoUrl] = useState('');
  const [song, setSong] = useState('');
  const [quote, setQuote] = useState('');

  // Step 3: Unlock date
  const [unlockPreset, setUnlockPreset] = useState('');
  const [unlockDate, setUnlockDate] = useState('');

  // Step 4: Questions
  const [questions, setQuestions] = useState<QuestionItem[]>(
    DEFAULT_QUESTIONS.map((q) => ({ text: q, isCustom: false, answer: '' }))
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const addTag = () => {
    const t = tagsInput.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagsInput('');
    }
  };

  const removeTag = (t: string) => {
    setTags(tags.filter((x) => x !== t));
  };

  const addQuestion = () => {
    setQuestions([...questions, { text: '', isCustom: true, answer: '' }]);
  };

  const removeQuestion = (idx: number) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx: number, text: string) => {
    setQuestions(questions.map((q, i) => (i === idx ? { ...q, text } : q)));
  };

  const updateAnswer = (idx: number, answer: string) => {
    setQuestions(questions.map((q, i) => (i === idx ? { ...q, answer } : q)));
  };

  const applyPreset = (preset: string) => {
    setUnlockPreset(preset);
    const now = new Date();
    switch (preset) {
      case '1week':
        now.setDate(now.getDate() + 7);
        break;
      case '1month':
        now.setMonth(now.getMonth() + 1);
        break;
      case '6months':
        now.setMonth(now.getMonth() + 6);
        break;
      case '1year':
        now.setFullYear(now.getFullYear() + 1);
        break;
      default:
        return;
    }
    setUnlockDate(now.toISOString().split('T')[0]);
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 0:
        return title.trim() !== '' && message.trim() !== '';
      case 1:
        return true;
      case 2:
        return unlockDate !== '';
      case 3:
        return questions.every((q) => q.text.trim() !== '' && q.answer.trim() !== '');
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setError(null);
    if (!canProceed()) {
      setError('Please answer all questions before locking your capsule.');
      return;
    }
    setSubmitting(true);

    const { id, error: createError } = await api.createCapsule({
      title: title.trim(),
      message: message.trim(),
      mood,
      category,
      tags,
      location,
      photo_url: photoUrl.trim() || null,
      song: song.trim(),
      quote: quote.trim(),
      unlock_date: unlockDate,
      questions: questions.map((q) => ({
        question_text: q.text.trim(),
        is_custom: q.isCustom,
      })),
      past_responses: questions.map((q) => ({
        question_text: q.text.trim(),
        answer: q.answer.trim(),
      })),
    });

    if (createError || !id) {
      setError(createError ?? 'Failed to create capsule');
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onNavigate('capsule', id);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-100">Create a Capsule</h1>
        <p className="mt-1 text-slate-400">Lock a moment. Meet your future self.</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-all ${
                i < step
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : i === step
                  ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-navy-800/50 text-slate-600'
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={`hidden text-sm font-medium sm:block ${
                i <= step ? 'text-slate-200' : 'text-slate-600'
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 rounded-full ${i < step ? 'bg-emerald-500/30' : 'bg-navy-700/50'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <GlassCard className="p-6 sm:p-8">
        {step === 0 && (
          <div className="step-enter space-y-5">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-100">
              <MessageSquare className="h-5 w-5 text-indigo-400" />
              Memory
            </h2>
            <Input
              label="Title"
              value={title}
              onChange={setTitle}
              placeholder="Give your capsule a title..."
              required
              maxLength={100}
            />
            <TextArea
              label="Memory / Message"
              value={message}
              onChange={setMessage}
              placeholder="Write your message to your future self..."
              required
              rows={5}
              maxLength={5000}
            />
            <MoodSelector
              value={mood}
              onChange={setMood}
              moods={MOODS}
              moodEmojis={MOOD_EMOJIS}
            />
            <Select
              label="Category"
              value={category}
              onChange={setCategory}
              options={CATEGORIES}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Tags</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Add a tag and press Enter..."
                  className="flex-1 rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20"
                />
                <Button variant="secondary" onClick={addTag} size="md">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-sm text-indigo-200"
                    >
                      {t}
                      <button onClick={() => removeTag(t)}>
                        <X className="h-3 w-3 hover:text-white" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <Input
              label="Location"
              value={location}
              onChange={setLocation}
              placeholder="Where are you right now?"
            />
          </div>
        )}

        {step === 1 && (
          <div className="step-enter space-y-5">
            <h2 className="text-xl font-semibold text-slate-100">Additional Details</h2>
            <p className="text-sm text-slate-400">All fields are optional. Add a personal touch.</p>

            {/* Photo */}
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-300">
                <ImageIcon className="h-4 w-4 text-indigo-400" />
                Photo URL
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20"
              />
              {photoUrl && (
                <div className="mt-3 overflow-hidden rounded-xl">
                  <img
                    src={photoUrl}
                    alt="Preview"
                    className="h-40 w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-300">
                <Music className="h-4 w-4 text-indigo-400" />
                Song
              </label>
              <input
                type="text"
                value={song}
                onChange={(e) => setSong(e.target.value)}
                placeholder="Song title and artist..."
                className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-300">
                <Quote className="h-4 w-4 text-indigo-400" />
                Quote
              </label>
              <textarea
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="A quote that resonates with you..."
                rows={2}
                className="w-full rounded-xl border border-indigo-400/15 bg-navy-900/50 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none transition-all focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20 resize-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-enter space-y-5">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-100">
              <Calendar className="h-5 w-5 text-indigo-400" />
              Unlock Date
            </h2>
            <p className="text-sm text-slate-400">When should this capsule be openable?</p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { id: '1week', label: '1 Week' },
                { id: '1month', label: '1 Month' },
                { id: '6months', label: '6 Months' },
                { id: '1year', label: '1 Year' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => applyPreset(opt.id)}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                    unlockPreset === opt.id
                      ? 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200'
                      : 'border-indigo-400/10 bg-navy-900/40 text-slate-400 hover:border-indigo-400/25 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-navy-700/50" />
              <span className="text-xs text-slate-600">OR</span>
              <div className="h-px flex-1 bg-navy-700/50" />
            </div>

            <Input
              label="Custom Date"
              type="date"
              value={unlockDate}
              onChange={(v) => {
                setUnlockDate(v);
                setUnlockPreset('');
              }}
              required
            />

            {unlockDate && (
              <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-4 text-center">
                <p className="text-sm text-indigo-200">
                  This capsule will unlock on{' '}
                  <span className="font-semibold">
                    {new Date(unlockDate + 'T00:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </p>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="step-enter space-y-5">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-100">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Questions for Future Me
            </h2>
            <p className="text-sm text-slate-400">
              Answer these questions now. When you open this capsule, you'll answer them again
              to see how you've changed.
            </p>

            {questions.map((q, idx) => (
              <div key={idx} className="rounded-xl border border-indigo-400/15 bg-navy-900/40 p-4">
                <div className="mb-3 flex items-start gap-2">
                  <input
                    type="text"
                    value={q.text}
                    onChange={(e) => updateQuestion(idx, e.target.value)}
                    placeholder="Question..."
                    disabled={!q.isCustom}
                    className={`flex-1 rounded-lg bg-transparent text-sm font-medium text-slate-200 outline-none ${
                      q.isCustom ? 'border-b border-indigo-400/20 pb-1' : 'cursor-default'
                    }`}
                  />
                  {q.isCustom && (
                    <button
                      onClick={() => removeQuestion(idx)}
                      className="rounded-lg p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <textarea
                  value={q.answer}
                  onChange={(e) => updateAnswer(idx, e.target.value)}
                  placeholder="Your answer..."
                  rows={2}
                  className="w-full rounded-lg border border-indigo-400/10 bg-navy-950/40 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-400/40 resize-none"
                />
              </div>
            ))}

            <Button variant="secondary" onClick={addQuestion} className="w-full">
              <Plus className="h-4 w-4" />
              Add Custom Question
            </Button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => (step > 0 ? setStep(step - 1) : onNavigate('dashboard'))}
          >
            <ChevronLeft className="h-4 w-4" />
            {step > 0 ? 'Back' : 'Cancel'}
          </Button>

          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitting || !canProceed()} size="lg">
              {submitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Lock My Capsule
                </>
              )}
            </Button>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
