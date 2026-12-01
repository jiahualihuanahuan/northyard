import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ContactLinks, Page } from "@/components/chrome";
import { Frame } from "@/components/frame";
import { type T } from "@/lib/content";
import { pageHead } from "@/lib/seo";
import { useSite } from "@/lib/site";

const AREAS = [
  { id: "toronto", label: { en: "Toronto", zh: "多伦多" } },
  { id: "york", label: { en: "York Region", zh: "约克区" } },
  { id: "other", label: { en: "Other", zh: "其他" } },
] as const satisfies readonly { id: string; label: T }[];

const TYPES = [
  { id: "listing", label: { en: "A house for sale", zh: "在售房屋" } },
  { id: "lease", label: { en: "A condo for lease", zh: "在租公寓" } },
  { id: "advisory", label: { en: "Buying or selling", zh: "买房或卖房" } },
  { id: "full", label: { en: "Landscape, full property", zh: "景观，整体庭院" } },
  { id: "pool", label: { en: "Pool & water", zh: "泳池与水景" } },
  { id: "terrace", label: { en: "Terrace & outdoor kitchen", zh: "露台与户外厨房" } },
  { id: "entry", label: { en: "Entry & driveway", zh: "入口与车道" } },
  { id: "staging", label: { en: "Interior staging", zh: "室内陈设" } },
] as const satisfies readonly { id: string; label: T }[];

type TypeId = (typeof TYPES)[number]["id"];

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { type?: TypeId; about?: string } => {
    const type = TYPES.find((x) => x.id === search.type)?.id;
    const about = typeof search.about === "string" ? search.about.slice(0, 180) : undefined;
    return { ...(type ? { type } : {}), ...(about ? { about } : {}) };
  },
  head: () =>
    pageHead({
      title: "Contact Jenny Bu — Real Estate and Landscape",
      description:
        "Jenny Bu is a real estate agent and landscape designer. Ask about a listing, a purchase or a lease, or a landscape project in Toronto and York Region.",
      path: "/contact",
    }),
  component: ContactPage,
});

/**
 * Delivery: FormSubmit (https://formsubmit.co) AJAX endpoint — no account, no secret.
 * The first submission triggers a one-time activation email to the inbox below;
 * the owner must click "Activate Form" once before messages are delivered.
 * If the request fails, the visitor is offered a prefilled mailto: fallback.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function endpoint(email: string) {
  return `https://formsubmit.co/ajax/${encodeURIComponent(email)}`;
}

function ContactPage() {
  const { content, t, tx } = useSite();
  const search = Route.useSearch();
  const [name, setName] = useState("");
  const [reach, setReach] = useState("");
  const [area, setArea] = useState<string>("toronto");
  const [type, setType] = useState<string>(search.type ?? "listing");
  const [notes, setNotes] = useState(search.about ?? "");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [honey, setHoney] = useState("");

  const areaEn = AREAS.find((a) => a.id === area)?.label.en ?? area;
  const typeEn = TYPES.find((x) => x.id === type)?.label.en ?? type;
  const subject = `Northyard inquiry — ${typeEn}`;
  const bodyText = [
    `Name: ${name}`,
    `Email or phone: ${reach}`,
    `Area: ${areaEn}`,
    `Project type: ${typeEn}`,
    "",
    notes,
  ].join("\n");
  const mailto = `mailto:${content.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !reach.trim()) {
      setError(tx("请留下姓名和联系方式。", "Please add your name and an email or phone number."));
      return;
    }
    if (honey) return; // bot filled the honeypot
    setError("");
    setReason("");
    setState("sending");
    const result = await deliver({
      name: name.trim(),
      "email or phone": reach.trim(),
      area: areaEn,
      "project type": typeEn,
      notes,
      _subject: subject,
      _template: "table",
      _captcha: "false",
      _honey: "",
      ...(EMAIL_RE.test(reach.trim()) ? { _replyto: reach.trim() } : {}),
    });
    if (result.ok) {
      setState("sent");
    } else {
      setReason(result.reason);
      setState("failed");
    }
  }

  async function deliver(payload: Record<string, string>): Promise<{ ok: true } | { ok: false; reason: string }> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(endpoint(content.email), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const text = await res.text();
      let data: { success?: unknown; message?: unknown } = {};
      try {
        data = JSON.parse(text) as typeof data;
      } catch {
        /* non-JSON (e.g. Cloudflare error page) */
      }
      // FormSubmit returns { success: "true" | "false", message }. Only an explicit true counts.
      if (res.ok && (data.success === true || data.success === "true")) return { ok: true };
      const message = typeof data.message === "string" ? data.message : "";
      if (/activat/i.test(message)) {
        return {
          ok: false,
          reason: tx("表单尚未激活（等待邮箱确认）。", "The form is awaiting activation by the site owner."),
        };
      }
      return { ok: false, reason: message || `HTTP ${res.status}` };
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === "AbortError";
      return {
        ok: false,
        reason: aborted ? tx("邮件服务无响应。", "The mail service did not respond.") : tx("网络错误。", "Network error."),
      };
    } finally {
      window.clearTimeout(timer);
    }
  }

  return (
    <Page>
      <main className="grid gap-12 px-5 pt-28 pb-24 md:grid-cols-12 md:px-8 lg:px-12">
        <div className="md:col-span-7">
          <p className="eyebrow text-muted">{tx("联系", "Contact")}</p>
          <h1 className="display mt-4 max-w-3xl text-5xl md:text-7xl">{t(content.contactCta.headline)}</h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted">{t(content.contactPage.intro)}</p>

          {state === "sent" ? (
            <div className="mt-14 max-w-xl">
              <p className="display text-4xl">{tx("已收到，谢谢。", "Thank you — received.")}</p>
              <p className="mt-4 text-sm leading-7 text-muted">
                {tx("我们会尽快回复，安排初次沟通。", "We'll reply to arrange a first conversation.")}
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-14 max-w-2xl">
              <label className="block">
                <span className="eyebrow text-muted">{tx("姓名", "Name")}</span>
                <input className="field" name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              </label>
              <label className="mt-6 block">
                <span className="eyebrow text-muted">{tx("邮箱或电话", "Email or phone")}</span>
                <input className="field" name="contact" value={reach} onChange={(e) => setReach(e.target.value)} autoComplete="email" required />
              </label>
              <label className="mt-6 block">
                <span className="eyebrow text-muted">{tx("所在区域", "Area")}</span>
                <select className="field" value={area} onChange={(e) => setArea(e.target.value)}>
                  {AREAS.map((a) => (
                    <option key={a.id} value={a.id}>{t(a.label)}</option>
                  ))}
                </select>
              </label>
              <label className="mt-6 block">
                <span className="eyebrow text-muted">{tx("项目类型", "Project type")}</span>
                <select className="field" value={type} onChange={(e) => setType(e.target.value)}>
                  {TYPES.map((x) => (
                    <option key={x.id} value={x.id}>{t(x.label)}</option>
                  ))}
                </select>
              </label>
              <label className="mt-6 block">
                <span className="eyebrow text-muted">{tx("备注", "Notes")}</span>
                <textarea className="field min-h-28 resize-y" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <input
                type="text"
                name="_honey"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
              />
              {error ? <p className="mt-4 text-sm text-accent">{error}</p> : null}
              {state === "failed" ? (
                <p className="mt-4 text-sm leading-6 text-accent">
                  {tx("发送没有成功", "That didn't go through")}
                  {reason ? ` (${reason})` : ""}
                  {tx("。你可以", ". You can")}{" "}
                  <a href={mailto} className="underline">{tx("改用邮件发送", "send it by email instead")}</a>
                  {tx("，或直接致电。", ", or call us directly.")}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={state === "sending"}
                className="tap mt-10 inline-flex min-h-11 items-center bg-accent px-6 text-sm text-accent-fg disabled:opacity-60"
              >
                {state === "sending" ? tx("发送中…", "Sending…") : tx("发送", "Send")}
              </button>
            </form>
          )}

          <div className="mt-14 text-sm leading-7">
            <p className="eyebrow text-muted">{tx("或直接联系", "Or reach us directly")}</p>
            <ContactLinks />
            <p className="text-muted">{t(content.city)}</p>
          </div>
        </div>
        <Frame
          src={content.contactPage.image}
          alt={tx("木构廊架下的户外厨房", "An outdoor kitchen beneath a timber pergola")}
          className="aspect-4/5 md:col-span-5"
        />
      </main>
    </Page>
  );
}
