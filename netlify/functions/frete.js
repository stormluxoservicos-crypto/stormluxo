
exports.handler = async (event) => {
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
  return { statusCode: 200, body: JSON.stringify({ status: res.status, data }) };
};
