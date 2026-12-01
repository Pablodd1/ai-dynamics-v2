// Shared Telegram Founder Alert Helper (Serverless non-route module: _telegramNotify.js)
// Sends instant push notifications to Jasmel's paired Telegram chat whenever a real lead,
// callback request, booking, or checkout arrives on aidynamic.pro.

function escapeTgHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export async function sendTelegramFounderAlert({
  badge = 'NEW LEAD',
  headline = '',
  name = '',
  email = '',
  phone = '',
  company = '',
  details = [],
  source = '',
} = {}) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim()
  const chatId = (process.env.TELEGRAM_CHAT_ID || '7838956683').trim()

  if (!token || !chatId) {
    return { sent: false, reason: 'telegram_not_configured' }
  }

  const lines = [
    `🚨 <b>[AI DYNAMIC PRO · ${escapeTgHtml(badge)}]</b>`,
    headline ? `<b>${escapeTgHtml(headline)}</b>` : '',
    '',
    name ? `👤 <b>Name:</b> ${escapeTgHtml(name)}` : '',
    company ? `🏢 <b>Company:</b> ${escapeTgHtml(company)}` : '',
    phone ? `📞 <b>Phone:</b> ${escapeTgHtml(phone)}` : '',
    email ? `✉️ <b>Email:</b> ${escapeTgHtml(email)}` : '',
    ...details
      .filter((d) => d && d.label && d.value)
      .map((d) => `• <b>${escapeTgHtml(d.label)}:</b> ${escapeTgHtml(d.value)}`),
    source ? `🔗 <b>Source:</b> ${escapeTgHtml(source)}` : '',
  ].filter((l, idx, arr) => !(l === '' && arr[idx - 1] === ''))

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n').trim(),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(4500),
    })
    const data = await res.json().catch(() => ({}))
    return { sent: Boolean(res.ok && data?.ok), messageId: data?.result?.message_id || null }
  } catch (err) {
    console.warn('[Telegram Notify] Non-critical warning:', err?.message || err)
    return { sent: false, error: err?.message }
  }
}
