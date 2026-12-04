# RDO Digital V11 — piloto Supabase (EGIS)

## Teste local, sem substituir a V10
1. Extraia todos os arquivos deste ZIP para uma nova pasta no computador.
2. Abra `index.html` no Chrome com internet. Entre com seu e-mail e senha cadastrados no Authentication do Supabase.
3. Crie um RDO fictício, identificando-o claramente como TESTE. Clique em Salvar RDO. Verifique a mensagem de salvamento online e o histórico.
4. No Supabase, consulte Table Editor > rdos e Storage > RDO > individuais. Devem existir o registro e os arquivos .xlsx e .pdf. Teste a abertura de um RDO salvo em outra aba/dispositivo usando a mesma versão.
5. Selecione o mês e clique em Baixar Excel mensal (.xlsx). O arquivo será gerado com as abas dos RDOs ativos e salvo em RDO/mensais/AAAA-MM.

## Escopo e limites
- Base V10 preservada: layout, geração de PDF A4 e Excel individual, histórico, visualização, edição, múltiplos registros por dia, lixeira, backup JSON e Excel mensal por abas.
- Integração usa somente a chave publicável, a sessão de usuário e as regras de acesso configuradas no Supabase. A senha não é armazenada pelo aplicativo. A sessão fica na aba do navegador; clique em Sair quando terminar. Rascunhos e assinaturas cadastradas localmente podem persistir no dispositivo.
- Piloto somente EGIS. A interface CBA e seus dois campos de comentários ainda não foram integrados. Não há publicação ou link público novo. Não use documentos reais antes da validação e autorização da empresa.
- Para não perder dados, não há migração automática nem exclusão automática no piloto. A lixeira é lógica, recuperável; versões antigas de documentos continuam no Storage. A cópia mensal é atualizada ao clicar em Baixar Excel mensal, não a cada edição. A geração de abas não foi alterada.
- A V10 recuperada não tinha importação direta de Excel. O backup JSON da V10 pode ser exportado e importado no piloto; primeiro faça backup e teste com dados fictícios. PDF/Excel de registros importados podem ser reconstruídos sob demanda; não são migrados como binários automaticamente.
- Não publicar assinatura/logotipos/dados corporativos em repositório público sem autorização. O arquivo de modelo da V10 contém recursos embutidos. As permissões atuais permitem que usuários EGIS autorizados consultem e editem todos os RDOs deste projeto; não foram testados conflitos de edição simultânea.
- Testado em ambiente simulado Chromium: login, registro, upload de PDF/Excel, Excel mensal, atualização do histórico. A navegação real foi bloqueada no ambiente de desenvolvimento; não foi executado nenhum acesso autenticado ao seu banco. O teste real fica a cargo do usuário. Não substitua a V10 até confirmar.
- Senha anteriormente exibida em captura de tela deve ser trocada se ainda estiver em uso; use uma senha exclusiva.
