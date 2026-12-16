export default async function handler(req, res) {
  const id = req.query.id;
  const token = process.env.MP_ACCESS_TOKEN;
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const d = await r.json();
  return res.status(200).json({ status: d.status, status_detail: d.status_detail });
}
