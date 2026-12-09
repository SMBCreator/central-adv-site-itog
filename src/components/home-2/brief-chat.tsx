"use client";

import { useEffect, useRef, useState } from "react";

import { ArrowUp, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { sendBriefRequest, type BriefInput } from "@/app/actions/brief";
import { SupportMascot } from "@/components/support/support-mascot";
import { Button } from "@/components/ui/button";
import {
  CONSENT_TEXT_VERSION,
  FLOW_STEPS,
  FLOW_TEXT,
  hasContact,
  PRIVACY_URL,
  REFUSAL_RE,
  TELEGRAM_URL,
} from "@/lib/chat-flow.config";
import { cn } from "@/lib/utils";

type Phase = "ask" | "consent" | "contact" | "review" | "sending" | "done";
type Message = {
  id: number;
  role: "bot" | "user";
  text: string;
  hint?: string;
  link?: { label: string; href: string };
};
type Answers = Partial<
  Record<"category" | "goal" | "geo" | "budget_range" | "contact", string>
>;

const REPLY_DELAY = 650;
const LAST = FLOW_STEPS.length - 1;

const initialMessages = (): Message[] => [
  { id: 0, role: "bot", text: FLOW_TEXT.greeting },
  {
    id: 1,
    role: "bot",
    text: FLOW_STEPS[0].question,
    hint: FLOW_STEPS[0].hint,
  },
];

export function BriefChat({
  source = "hero_chat",
  preset = "",
}: {
  source?: BriefInput["source"];
  preset?: string;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [phase, setPhase] = useState<Phase>("ask");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const idRef = useRef(2);
  const logRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const log = logRef.current;
    log?.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
  }, [messages, typing, phase]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const push = (message: Omit<Message, "id">) =>
    setMessages((prev) => [...prev, { id: idRef.current++, ...message }]);

  const botReply = (message: Omit<Message, "id" | "role">, after?: () => void) => {
    setTyping(true);
    timerRef.current = window.setTimeout(() => {
      setTyping(false);
      push({ role: "bot", ...message });
      after?.();
    }, REPLY_DELAY);
  };

  const askStep = (index: number) => {
    const next = FLOW_STEPS[index];
    botReply({ text: next.question, hint: next.hint }, () => {
      setStep(index);
      setPhase(next.key === "contact" ? "contact" : "ask");
      if (next.key === "goal" && preset) setDraft(preset);
    });
  };

  const askConsent = () => {
    botReply({ text: FLOW_TEXT.consentQuestion }, () => {
      setStep(LAST);
      setPhase("consent");
    });
  };

  const reviewLine = (a: Answers) =>
    [a.category, a.goal, a.geo, a.budget_range, a.contact].filter(Boolean).join(" · ");

  const submit = async (final: Answers) => {
    setPhase("sending");
    setTyping(true);
    try {
      const result = await sendBriefRequest({
        category: final.category ?? "",
        goal: final.goal ?? "",
        geo: final.geo ?? "",
        budget_range: final.budget_range ?? "",
        contact: final.contact ?? "",
        consent,
        consent_text_version: CONSENT_TEXT_VERSION,
        source,
      });
      setTyping(false);
      if (result.ok) {
        push({ role: "bot", text: FLOW_TEXT.done });
        setPhase("done");
      } else {
        push({
          role: "bot",
          text: result.error?.startsWith("Укажите")
            ? FLOW_TEXT.contactMissing
            : FLOW_TEXT.sendFailed,
          link: { label: FLOW_TEXT.telegramLabel, href: TELEGRAM_URL },
        });
        setPhase("review");
      }
    } catch {
      setTyping(false);
      push({
        role: "bot",
        text: FLOW_TEXT.sendFailed,
        link: { label: FLOW_TEXT.telegramLabel, href: TELEGRAM_URL },
      });
      setPhase("review");
    }
  };

  const agree = () => {
    if (phase !== "consent" || typing) return;
    setConsent(true);
    push({ role: "user", text: FLOW_TEXT.consentAgree });
    setPhase("contact");
    botReply({ text: FLOW_TEXT.consentThanks }, () => {
      const contactStep = FLOW_STEPS[LAST];
      botReply({ text: contactStep.question, hint: contactStep.hint });
    });
  };

  const answer = (raw: string) => {
    const text = raw.trim().slice(0, 500);
    if (!text || typing) return;

    if (phase === "consent") {
      setDraft("");
      push({ role: "user", text });
      if (REFUSAL_RE.test(text)) {
        botReply({
          text: FLOW_TEXT.consentRefused,
          link: { label: FLOW_TEXT.telegramLabel, href: TELEGRAM_URL },
        });
      } else {
        botReply({ text: FLOW_TEXT.consentRepeat });
      }
      return;
    }

    if (phase === "ask") {
      const key = FLOW_STEPS[step].key;
      setDraft("");
      push({ role: "user", text });
      setAnswers((prev) => ({ ...prev, [key]: text }));
      if (step < LAST - 1) askStep(step + 1);
      else if (consent) {
        const contactStep = FLOW_STEPS[LAST];
        botReply({ text: contactStep.question, hint: contactStep.hint }, () => {
          setStep(LAST);
          setPhase("contact");
        });
      } else askConsent();
      return;
    }

    if (phase === "contact") {
      if (!hasContact(text)) {
        setDraft("");
        push({ role: "user", text });
        botReply({ text: FLOW_TEXT.contactMissing });
        return;
      }
      setDraft("");
      push({ role: "user", text });
      const final = { ...answers, contact: text };
      setAnswers(final);
      botReply(
        { text: `${FLOW_TEXT.reviewIntro}\n${reviewLine(final)}` },
        () => setPhase("review"),
      );
    }
  };

  const edit = () => {
    window.clearTimeout(timerRef.current);
    setAnswers({});
    setDraft("");
    setStep(0);
    setPhase("ask");
    push({ role: "user", text: FLOW_TEXT.edit });
    askStep(0);
  };

  const restart = () => {
    window.clearTimeout(timerRef.current);
    idRef.current = 2;
    setMessages(initialMessages());
    setPhase("ask");
    setStep(0);
    setAnswers({});
    setConsent(false);
    setDraft("");
    setTyping(false);
  };

  const current = FLOW_STEPS[step];
  const busy = typing || phase === "sending";
  const inputDisabled = phase === "done" || phase === "review" || phase === "sending";
  const optionsVisible = !busy && phase === "ask" && current.options.length > 0;

  const placeholder =
    phase === "done"
      ? "Заявка отправлена"
      : phase === "consent"
        ? "Нажмите «Согласен» выше"
        : phase === "review"
          ? "Проверьте заявку выше"
          : current.placeholder;

  return (
    <div className="bg-card text-card-foreground relative z-10 flex h-[29rem] w-full max-w-[27rem] flex-col overflow-hidden rounded-3xl shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_40px_80px_-30px_rgba(0,0,0,0.55)] sm:h-[32rem]">
      <header className="bg-card relative z-10 flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <SupportMascot className="size-8 shrink-0" />
          <div className="flex min-w-0 flex-col">
            <p className="truncate text-sm leading-tight font-medium">Агент Central ADV</p>
            <p
              className="font-ui text-muted-foreground text-[11px] leading-tight whitespace-nowrap tabular-nums"
              aria-live="polite"
            >
              {phase === "done"
                ? "Заявка принята"
                : phase === "review" || phase === "sending"
                  ? "Проверка заявки"
                  : `Шаг ${step + 1}/${FLOW_STEPS.length}`}
            </p>
          </div>
        </div>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Диалог с агентом"
        className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5"
      >
        <AnimatePresence initial={false}>
          {messages.map((m) =>
            m.role === "bot" ? (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="flex max-w-[90%] items-end gap-2 self-start"
              >
                <SupportMascot still className="size-6 shrink-0" />
                <div className="bg-muted min-w-0 rounded-2xl rounded-bl-md px-3.5 py-2 text-sm leading-relaxed">
                  <p className="text-pretty whitespace-pre-line">{m.text}</p>
                  {m.hint && (
                    <p className="text-muted-foreground mt-1.5 text-[12px] leading-snug text-pretty">
                      {m.hint}
                    </p>
                  )}
                  {m.link && (
                    <a
                      href={m.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary mt-1.5 inline-block text-[13px] font-medium underline underline-offset-4"
                    >
                      {m.link.label}
                    </a>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.p
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="bg-primary text-primary-foreground max-w-[80%] self-end rounded-2xl rounded-br-md px-3.5 py-2 text-sm leading-relaxed break-words"
              >
                {m.text}
              </motion.p>
            ),
          )}
        </AnimatePresence>

        {typing && (
          <div className="flex items-end gap-2 self-start">
            <SupportMascot still className="size-6 shrink-0" />
            <span
              className="bg-muted flex gap-1 rounded-2xl rounded-bl-md px-3.5 py-3"
              aria-label="Агент печатает"
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="bg-muted-foreground/50 size-1.5 animate-bounce rounded-full"
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </span>
          </div>
        )}

        {optionsVisible && (
          <div className="flex flex-wrap gap-2 pt-1 pl-8">
            {current.options.map((option) => (
              <Button
                key={option}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => answer(option)}
                className="h-8 rounded-full px-3.5 text-[13px] shadow-none"
              >
                {option}
              </Button>
            ))}
          </div>
        )}

        {!busy && phase === "consent" && (
          <div className="flex flex-wrap gap-2 pt-1 pl-8">
            <Button
              type="button"
              size="sm"
              onClick={agree}
              className="h-8 rounded-full px-4 text-[13px]"
            >
              {FLOW_TEXT.consentAgree}
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 rounded-full px-3.5 text-[13px] shadow-none"
            >
              <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer">
                {FLOW_TEXT.consentRead}
              </a>
            </Button>
          </div>
        )}

        {!busy && phase === "review" && (
          <div className="flex flex-wrap gap-2 pt-1 pl-8">
            <Button
              type="button"
              size="sm"
              onClick={() => void submit(answers)}
              className="h-8 rounded-full px-4 text-[13px]"
            >
              {FLOW_TEXT.send}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={edit}
              className="h-8 rounded-full px-3.5 text-[13px] shadow-none"
            >
              {FLOW_TEXT.edit}
            </Button>
          </div>
        )}

        {phase === "done" && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={restart}
            className="text-muted-foreground mt-1 self-start"
          >
            <RotateCcw aria-hidden />
            Заполнить заново
          </Button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          answer(draft);
        }}
        className="p-3"
      >
        <div
          className={cn(
            "bg-background focus-within:ring-ring/40 flex items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-4 focus-within:ring-2",
            inputDisabled && "opacity-60",
          )}
        >
          <label htmlFor={`brief-input-${source}`} className="sr-only">
            Ваш ответ
          </label>
          <input
            id={`brief-input-${source}`}
            value={draft}
            maxLength={500}
            disabled={inputDisabled}
            autoComplete="off"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === "Enter") {
                e.preventDefault();
                answer(draft);
              }
            }}
            placeholder={placeholder}
            className="placeholder:text-muted-foreground/80 min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!draft.trim() || busy || inputDisabled}
            aria-label="Отправить ответ"
            className="size-9 shrink-0"
          >
            <ArrowUp aria-hidden />
          </Button>
        </div>
      </form>
    </div>
  );
}
