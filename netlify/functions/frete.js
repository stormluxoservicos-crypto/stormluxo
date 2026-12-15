exports.handler = async (event) => {
  try {
    const cepDestino = event.queryStringParameters.cep;
    const token = process.env.SUPERFRETE_TOKEN;
    const res = await fetch("https://api.superfrete.com/api/v0/calculator", {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "StormLuxo (contato@stormluxo.com)" },
      body: JSON.stringify({
        from: { postal_code: "01005000" },
        to: { postal_code: cepDestino },
        services: "1,2,3,4,17",
        options: { own_hand: false, receipt: false, insurance_value: 149.90, use_insurance_value: true },
        package: { height: 10, width: 10, length: 19, weight: 0.3, quantity: 1 }
      })
    });
    const data = await res.json();
    const lista = Array.isArray(data) ? data.filter(s => s.price && !s.has_error) : [];
    if (!lista.length) return { statusCode: 200, body: JSON.stringify({ erro: "Sem frete para esse CEP. Tente 05814100 para testar." }) };
    const fretes = lista.map(s => ({ nome: s.name, preco: s.price, prazo: s.delivery_time, desconto: s.discount }));
    return { statusCode: 200, headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(fretes) };
  } catch (e) {
    return { statusCode: 200, body: JSON.stringify({ erro: "Erro ao calcular frete." }) };
  }
};
