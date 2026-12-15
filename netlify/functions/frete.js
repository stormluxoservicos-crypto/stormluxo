exports.handler = async (event) => {
  const cepDestino = event.queryStringParameters.cep;
  const token = process.env.SUPERFRETE_TOKEN;
  if(!token) return { statusCode: 500, body: JSON.stringify({erro: "Token não configurado no Netlify"}) };

  try {
    const res = await fetch("https://api.superfrete.com/api/v0/calculator", {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "Storm Luxo (https://stormluxo.netlify.app)" },
      body: JSON.stringify({
        from: { postal_code: "01005000" },
        to: { postal_code: cepDestino },
        services: "1,2,3,4,17",
        options: { own_hand: false, receipt: false, insurance_value: 149.90, use_insurance_value: false },
        package: { height: 10, width: 10, length: 19, weight: 0.3, quantity: 1 }
      })
    });
    const data = await res.json();
    // Filtra e formata
    let lista = [];
    if(Array.isArray(data)){
      data.forEach(s => {
        if(s && s.price && !s.has_error){
          lista.push({ nome: s.name || s.service || "Transportadora", preco: parseFloat(s.price), prazo: s.delivery_time || s.delivery_range?.max || 0 });
        }
      });
    }
    if(lista.length===0) return { statusCode: 200, body: JSON.stringify({erro: "Sem frete para esse CEP. Tente 05814100 para testar."}) };
    return { statusCode: 200, body: JSON.stringify(lista) };
  } catch(e){
    return { statusCode: 500, body: JSON.stringify({erro: e.message}) };
  }
};