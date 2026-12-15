import { toast } from 'sonner'
import type { Delivery } from '../data/mock-deliveries'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildBarcodeSvg(code: string): string {
  const bars: string[] = []
  let x = 8
  for (let i = 0; i < code.length; i++) {
    const charCode = code.charCodeAt(i)
    for (let bit = 0; bit < 4; bit++) {
      const wide = ((charCode >> bit) & 1) === 1
      const w = wide ? 3 : 1.5
      if (bit % 2 === 0 || wide) {
        bars.push(
          `<rect x='${x}' y='4' width='${w}' height='44' fill='#000000'/>`
        )
      }
      x += w + 2
    }
  }
  const totalWidth = Math.max(220, Math.ceil(x + 8))
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${totalWidth} 52' width='100%' height='52' preserveAspectRatio='none'>${bars.join('')}</svg>`
}

export function buildShippingLabel10x15Html(delivery: Delivery): string {
  const tracking = escapeHtml(delivery.trackingCode ?? 'SEM-RASTREIO')
  const orderCode = escapeHtml(delivery.orderCode)
  const carrier = escapeHtml(delivery.carrier)
  const subscriberName = escapeHtml(delivery.subscriberName)
  const cityUf = escapeHtml(delivery.cityUf)
  const planName = escapeHtml(delivery.planName)
  const cycle = escapeHtml(delivery.cycle)
  const itemsSummary = escapeHtml(delivery.itemsSummary)
  const createdAt = escapeHtml(delivery.createdAt)
  const barcodeSvg = buildBarcodeSvg(delivery.trackingCode ?? delivery.orderCode)

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>Etiqueta 10x15 - ${orderCode}</title>
    <style>
      @page { size: 100mm 150mm; margin: 0; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: 'Inter', Arial, Helvetica, sans-serif;
        color: #000000;
        background: #ffffff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .label {
        width: 100mm;
        height: 150mm;
        padding: 5mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        border: 1px solid #000000;
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #000000;
        padding-bottom: 3mm;
      }
      .brand { font-size: 12pt; font-weight: 800; letter-spacing: -0.02em; }
      .sub { font-size: 8pt; color: #333333; margin-top: 1mm; }
      .order-box { text-align: right; }
      .order-code { font-family: monospace; font-size: 11pt; font-weight: 700; }
      .carrier { font-size: 8.5pt; font-weight: 600; margin-top: 1mm; }
      .tracking-block {
        border: 1.5px solid #000000;
        padding: 3mm;
        text-align: center;
      }
      .tracking-label {
        font-size: 7.5pt;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .tracking-code {
        font-family: monospace;
        font-size: 14pt;
        font-weight: 800;
        margin: 1.5mm 0 2mm;
      }
      .section {
        border-top: 1px solid #000000;
        padding-top: 2.5mm;
      }
      .section-title {
        font-size: 7.5pt;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        margin-bottom: 1.5mm;
      }
      .dest-name { font-size: 12pt; font-weight: 700; }
      .dest-city { font-size: 10pt; font-weight: 600; margin-top: 1mm; }
      .note { font-size: 7.5pt; color: #444444; margin-top: 1.5mm; }
      .content-line { font-size: 8.5pt; line-height: 1.35; }
      .footer {
        border-top: 2px solid #000000;
        padding-top: 2.5mm;
        display: flex;
        justify-content: space-between;
        font-size: 7.5pt;
      }
    </style>
  </head>
  <body>
    <main class="label">
      <header class="header">
        <div>
          <div class="brand">SubFlow</div>
          <div class="sub">Café Raiz Clube · 10×15 cm</div>
        </div>
        <div class="order-box">
          <div class="order-code">${orderCode}</div>
          <div class="carrier">${carrier}</div>
        </div>
      </header>

      <section class="tracking-block">
        <div class="tracking-label">Código de Rastreamento</div>
        <div class="tracking-code">${tracking}</div>
        ${barcodeSvg}
      </section>

      <section class="section">
        <div class="section-title">Destinatário</div>
        <div class="dest-name">${subscriberName}</div>
        <div class="dest-city">${cityUf}</div>
        <div class="note">Endereço completo impresso pela central na postagem.</div>
      </section>

      <section class="section">
        <div class="section-title">Conteúdo &amp; Ciclo</div>
        <div class="content-line"><strong>${planName}</strong> · ${cycle}</div>
        <div class="content-line">${itemsSummary}</div>
      </section>

      <footer class="footer">
        <div><strong>Remetente:</strong> Café Raiz Clube · Varginha / MG</div>
        <div>Emissão: ${createdAt}</div>
      </footer>
    </main>
  </body>
</html>`
}

export function printShippingLabel10x15(delivery: Delivery): void {
  if (!delivery.trackingCode) {
    toast.error('Gere a etiqueta antes de imprimir.')
    return
  }

  const html = buildShippingLabel10x15Html(delivery)
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.position = 'fixed'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.style.right = '0'
  iframe.style.bottom = '0'

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus()
      iframe.contentWindow?.print()
    } finally {
      setTimeout(() => {
        iframe.remove()
      }, 1000)
    }
  }

  iframe.srcdoc = html
  document.body.appendChild(iframe)
  toast.success(
    `Etiqueta 10×15 enviada para impressão (${delivery.orderCode}).`
  )
}
