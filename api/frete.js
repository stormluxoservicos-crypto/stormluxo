export default async function handler(req, res) {
  const cep = req.query.cep || '';
  if (!cep || cep.replace(/\D/g,'').length !== 8) return res.status(400).json({ erro: 'CEP inválido' });
  return res.status(200).json([
    { nome: 'PAC - Correios', preco: 19.90, prazo: 8 },
    { nome: 'SEDEX - Correios', preco: 29.90, prazo: 3 }
  ]);
}
