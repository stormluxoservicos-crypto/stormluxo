export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Só POST' });
  try {
    const d = req.body;
    const { nome, email, cpf, telefone, itens, total, tipo, token, parcelas } = d;
    const valor = Number(total) || itens.reduce((s,i)=>s+Number(i.preco)*i.qtd,0);
    const cpfLimpo = String(cpf).replace(/\D/g,'');
    let body = {
      transaction_amount: valor,
    description: 'Storm Luxo - Relógio',
statement_descriptor: 'STORM LUXO',
      payer: {
        email: email,
        first_name: nome.split(' ')[0] || nome,
        last_name: nome.split(' ').slice(1).join(' ') || nome,
        identification: { type: 'CPF', number: cpfLimpo }
      },
      external_reference: `STORM-${Date.now()}`
    };
    if (tipo === 'pix') body.payment_method_id = 'pix';
    else { body.token = token; body.installments = Number(parcelas) || 1; body.payment_method_id = 'visa'; }
    const r = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `STORM-${Date.now()}-${Math.random().toString(36).slice(2)}`
      },
      body: JSON.stringify(body)
    });
    const json = await r.json();
    if (!r.ok) return res.status(400).json(json);
    if (tipo === 'pix') {
      const qr = json.point_of_interaction?.transaction_data;
      return res.status(200).json({ tipo:'pix', id: json.id, status: json.status, qr_code: qr?.qr_code, qr_code_base64: qr?.qr_code_base64, valor });
    } else {
      return res.status(200).json({ tipo:'cartao', id: json.id, status: json.status, status_detail: json.status_detail, valor });
    }
  } catch (e) { return res.status(500).json({ erro: e.message }); }
}
