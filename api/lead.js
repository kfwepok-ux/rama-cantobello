const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { message: 'Método não permitido.' });
  }

  try {
    const { nome, whatsapp, email } = req.body || {};

    if (!nome || !whatsapp || !email) {
      return json(res, 400, { message: 'Preencha nome, WhatsApp e e-mail.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return json(res, 400, { message: 'Informe um e-mail válido.' });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'CantoBello <onboarding@resend.dev>';
    const notifyEmail = process.env.NOTIFY_EMAIL;

    if (!supabaseUrl || !supabaseKey) {
      return json(res, 500, { message: 'Supabase não configurado nas variáveis de ambiente.' });
    }

    const lead = {
      nome: String(nome).trim(),
      whatsapp: String(whatsapp).trim(),
      email: cleanEmail
    };

    const dbRes = await fetch(`${supabaseUrl}/rest/v1/lista_espera`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(lead)
    });

    if (!dbRes.ok) {
      const dbText = await dbRes.text();
      if (dbRes.status === 409 || dbText.toLowerCase().includes('duplicate')) {
        return json(res, 409, { message: 'Este e-mail já está na lista. 😊' });
      }
      console.error('Supabase error:', dbText);
      return json(res, 500, { message: 'Não foi possível salvar seu cadastro agora.' });
    }

    if (resendApiKey) {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1e4a15; line-height: 1.6;">
          <h1 style="color:#2a6e1e;">Você está na lista de espera da CantoBello 🌿</h1>
          <p>Olá, ${lead.nome}!</p>
          <p>Recebemos o seu cadastro para receber acesso prioritário ao próximo evento de bananicultura sustentável da CantoBello.</p>
          <p>Assim que as vagas abrirem, entraremos em contato com todos os detalhes pelo WhatsApp informado.</p>
          <p style="margin-top: 28px; font-size: 14px; color:#4a5e42;">Da terra à sua mesa, com propósito.</p>
          <p style="font-weight: bold;">Equipe CantoBello</p>
        </div>
      `;

      const sendToLead = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [lead.email],
          subject: 'Confirmação — Lista de Espera CantoBello',
          html: emailHtml
        })
      });

      if (!sendToLead.ok) {
        console.error('Resend lead email error:', await sendToLead.text());
      }

      if (notifyEmail) {
        const adminHtml = `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Novo cadastro na lista de espera</h2>
            <p><strong>Nome:</strong> ${lead.nome}</p>
            <p><strong>WhatsApp:</strong> ${lead.whatsapp}</p>
            <p><strong>E-mail:</strong> ${lead.email}</p>
          </div>
        `;

        const sendToAdmin = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [notifyEmail],
            subject: 'Novo lead — Lista de Espera CantoBello',
            html: adminHtml
          })
        });

        if (!sendToAdmin.ok) {
          console.error('Resend admin email error:', await sendToAdmin.text());
        }
      }
    }

    return json(res, 200, { ok: true });
  } catch (error) {
    console.error(error);
    return json(res, 500, { message: 'Algo deu errado. Tente novamente.' });
  }
};
