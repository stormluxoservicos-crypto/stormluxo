// netlify/functions/criar-pagamento.js
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Só POST' };
  }
  try {
    const dados = JSON.parse(event.body);
    const { nome, email, cpf, telefone, itens, total } = dados;

    const preference = {
      items: itens.map(i => ({
        title: i.nome,
        quantity: i.qtd,
        unit_price: Number(i.preco),
        currency_id: 'BRL'
      })),
      payer: {
        name: nome,
        email: email,
        phone: { number: telefone },
        identification: { type: 'CPF', number: cpf }
      },
      back_urls: {
        success: 'https://stormluxo.netlify.app/?pagamento=sucesso',
        failure: 'https://stormluxo.netlify.app/?pagamento=erro',
        pending: 'https://stormluxo.netlify.app/?pagamento=pendente'
      },
      auto_return: 'approved',
      statement_descriptor: 'STORM LUXO',
      external_reference: `STORM-${Date.now()}`
    };

    const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(preference)
    });

    const json = await res.json();
    if (!res.ok) {
      return { statusCode: 400, body: JSON.stringify(json) };
    }
    return { statusCode: 200, body: JSON.stringify({ init_point: json.init_point }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ erro: e.message }) };
  }
};
