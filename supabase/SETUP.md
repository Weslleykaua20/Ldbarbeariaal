# Configuração do backend da LD Barbearia

Esta pasta prepara a migração do protótipo para Supabase. O frontend atual ainda usa localStorage; não publique como sistema de agendamento real até concluir a integração descrita abaixo.

## 1. Criar o projeto
1. Crie um projeto no Supabase e guarde a URL e a chave pública (anon/publishable).
2. No SQL Editor, execute o arquivo `migrations/001_initial_schema.sql`.
3. Em Authentication → URL Configuration, configure a URL local e a URL final do site.
4. Em Authentication → Providers, habilite Google e configure OAuth Client ID/Secret no Google Cloud. O segredo OAuth fica apenas no Supabase.
5. Habilite confirmação de e-mail e configure SMTP próprio antes de produção.

## 2. Configurar o frontend
Copie `supabase-config.example.js` para `supabase-config.js` e preencha:
- `url`: Project URL do Supabase.
- `anonKey`: chave pública anon/publishable.

A chave pública pode estar no navegador porque as tabelas são protegidas por RLS. Nunca coloque `service_role`, senha do banco ou segredo OAuth no frontend. Não comite o arquivo de configuração real.

## 3. Criar o acesso do barbeiro
1. Cadastre a conta do barbeiro pelo fluxo de autenticação.
2. Localize o UUID em Authentication → Users.
3. No SQL Editor, execute:
   `update public.profiles set role = 'barber' where id = '<AUTH_USER_UUID>';`
4. Não crie opção de escolha de perfil administrativo no cadastro público.

## 4. Modelo de dados incluído
- `profiles`: identidade e papel do usuário.
- `services`: catálogo e duração/preço.
- `business_settings`: funcionamento, pausas e folgas.
- `appointments`: agendamentos com snapshot de preço/serviço.
- `book_appointment(...)`: RPC transacional que exige sessão, valida dados e impede sobreposição de horários no banco.

As políticas RLS impedem clientes de consultar agendamentos de outras pessoas e reservam a administração à conta promovida manualmente. A constraint de exclusão impede dois agendamentos simultâneos conflitantes, inclusive em requisições concorrentes.

## 5. O que falta antes de produção
O código da interface original ainda precisa ser migrado para consumir estas tabelas e a RPC, incluindo login Google/e-mail, recuperação de senha, agenda remota, gestão de serviços/horários e testes de ponta a ponta. A criação da estrutura SQL, sozinha, não transforma o site atual em sistema online. Também configure domínio/HTTPS, CAPTCHA e limites de autenticação, logs e backups.
