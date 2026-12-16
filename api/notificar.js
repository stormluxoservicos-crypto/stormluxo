// api/notificar.js - Envia e-mail para a loja
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });

  try {
    const { nome, telefone, email, endereco, itens, total, pagamento, id } = req.body;

    const textoItens = itens.map(i => `${i.nome} x${i.qtd} - R$ ${(i.preco * i.qtd).toFixed(2)}`).join('\n');

    const htmlEmail = `
      <h2>🛒 NOVO PEDIDO - STORM LUXO</h2>
      <p><b>Pedido:</b> #${id}</p>
      <p><b>Cliente:</b> ${nome}</p>
      <p><b>Telefone:</b> ${telefone}</p>
      <p><b>E-mail do cliente:</b> ${email}</p>
      <p><b>Endereço:</b> ${endereco}</p>
      <p><b>Pagamento:</b> ${pagamento}</p>
      <hr>
      <p><b>Itens:</b><br>${textoItens.replace(/\n/g, '<br>')}</p>
      <p><b>Total: R$ ${Number(total).toFixed(2)}</b></p>
      <hr>
      <p>📱 WhatsApp do cliente: https://wa.me/55${String(telefone).replace(/\D/g, '')}</p>
    `;

    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Storm Luxo <onboarding@resend.dev>',
        to: ['storm.luxo.servicos@gmail.com'],
        subject: `🛒 Novo Pedido #${id} - ${nome} - R$ ${Number(total).toFixed(2)}`,
        html: htmlEmail
      })
    });

    const dados = await resp.json();
    return res.status(200).json({ ok: true, dados });
  } catch (e) {
    return res.status(500).json({ erro: e.message });
  }
}
