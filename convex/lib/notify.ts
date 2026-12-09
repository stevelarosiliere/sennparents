import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { resend } from "../email";
import { findGroup, leadEmails } from "./access";
import {
  emailFrom,
  emailReady,
  emailReplyTo,
  renderNotice,
  siteUrl,
} from "./emailTemplate";
import { UNSORTED } from "./groups";

/* One-off emails to staff and to parents who submitted an event or used a
   contact form. Every function here is a no-op until Resend is set up. */

async function send(
  ctx: MutationCtx,
  to: string[],
  subject: string,
  heading: string,
  body: string,
  spanish = false,
  replyTo?: string,
) {
  if (!emailReady() || to.length === 0) {
    console.log(`Email not configured or no recipient; skipped "${subject}"`);
    return;
  }
  const { html, text } = renderNotice({ heading, body, spanish });
  await resend.sendEmail(ctx, {
    from: emailFrom(),
    to,
    replyTo: [replyTo ?? emailReplyTo()],
    subject,
    html,
    text,
  });
}

async function groupLabel(ctx: MutationCtx, slug: string) {
  if (slug === UNSORTED) return null;
  return (await findGroup(ctx, slug))?.full ?? slug;
}

/** Tell a group's leads (or the site admins) a parent submitted an event. */
export async function eventSubmitted(ctx: MutationCtx, e: Doc<"events">) {
  const label = await groupLabel(ctx, e.group);
  const to = await leadEmails(ctx, e.group === UNSORTED ? null : e.group);
  const who = e.submitter!;
  await send(
    ctx,
    to,
    `New event to review: ${e.title}`,
    "A parent submitted an event",
    [
      `${who.name} (${who.email}) submitted "${e.title}" for ${e.date} at ${e.time}${label ? ` for ${label}` : ". They weren't sure which group it belongs to, so it's waiting for a site admin"}.`,
      who.lang === "es"
        ? "They wrote it in Spanish. The English version was machine translated, so check it reads right."
        : "",
      who.note ? `Their note: ${who.note}` : "",
      `Approve, edit, or turn it down here: ${siteUrl()}/dashboard${e.group === UNSORTED ? "" : `/groups/${e.group}`}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    false,
    who.email,
  );
}

/** Confirm to the parent that their event arrived. */
export async function eventReceived(ctx: MutationCtx, e: Doc<"events">) {
  const who = e.submitter!;
  const es = who.lang === "es";
  await send(
    ctx,
    [who.email],
    es ? `Recibimos su evento: ${e.title}` : `We got your event: ${e.title}`,
    es ? "Gracias por enviar su evento" : "Thanks for sending your event",
    es
      ? `Hola ${who.name},\n\nRecibimos "${e.title}". Un líder del grupo lo revisará pronto y le avisaremos por correo cuando se publique.`
      : `Hi ${who.name},\n\nWe got "${e.title}". A group lead will look at it soon, and we'll email you when it's on the calendar.`,
    es,
  );
}

export async function eventReviewed(
  ctx: MutationCtx,
  e: Doc<"events">,
  approved: boolean,
) {
  const who = e.submitter;
  if (!who) return;
  const es = who.lang === "es";
  const link = `${siteUrl()}${es ? "/es" : ""}/#calendar`;
  const note = e.rejectNote ? `\n\n${es ? "Nota del grupo" : "A note from the group"}: ${e.rejectNote}` : "";
  await send(
    ctx,
    [who.email],
    approved
      ? es
        ? `Su evento ya está publicado: ${e.title}`
        : `Your event is on the calendar: ${e.title}`
      : es
        ? `Sobre su evento: ${e.title}`
        : `About your event: ${e.title}`,
    approved
      ? es
        ? "Su evento está publicado"
        : "Your event is live"
      : es
        ? "Su evento no se publicó"
        : "Your event wasn't posted",
    approved
      ? es
        ? `Hola ${who.name},\n\n"${e.title}" ya aparece en el calendario de Senn Parents: ${link}`
        : `Hi ${who.name},\n\n"${e.title}" is now on the Senn Parents calendar: ${link}`
      : es
        ? `Hola ${who.name},\n\nEl grupo revisó "${e.title}" y decidió no publicarlo esta vez.${note}\n\nSi tiene preguntas, responda a este correo.`
        : `Hi ${who.name},\n\nThe group looked at "${e.title}" and decided not to post it this time.${note}\n\nIf you have questions, reply to this email.`,
    es,
  );
}

/** Forward a group page contact form message to the group's leads. */
export async function contactMessage(
  ctx: MutationCtx,
  m: { group: string; name: string; email: string; message: string },
) {
  const label = (await groupLabel(ctx, m.group)) ?? "Senn Parents";
  const g = await findGroup(ctx, m.group);
  const to = new Set(await leadEmails(ctx, m.group));
  for (const c of g?.contacts ?? []) if (c.email) to.add(c.email);
  to.add(emailReplyTo());
  await send(
    ctx,
    [...to],
    `Message for ${label} from ${m.name}`,
    `A parent wrote to ${label}`,
    `${m.name} (${m.email}) wrote:\n\n${m.message}\n\nReply to this email to answer them directly.`,
    false,
    m.email,
  );
}
