export default async function handler(req, res) {
  const cep = (req.query.cep || '').replace(/\D/g,'');
  if (cep.length !== 8) return res.status(400).json({ erro: 'CEP inválido' });
  try {
    const r = await fetch('https://api.superfrete.com/api/v0/calculator', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.SUPERFRETE_TOKEN,
        'Content-Type': 'application/json',
        'User-Agent': 'Storm Luxo'
      },
      body: JSON.stringify({
        from: { postal_code: '01005000' },
        to: { postal_code: cep },
        services: '1,2',
        options: { own_hand: false, receipt: false },
        package: { height: 10, width: 10, length: 19, weight: 0.3 }
      })
    });
    const dados = await r.json();
    const fretes = dados.filter(f => !f.has_error).map(f => ({
      nome: f.name,
      preco: f.price,
      prazo: f.delivery_time
    }));
    return res.status(200).json(fretes);
  } catch(e) {
    return res.status(500).json({ erro: e.message });
  }
}
