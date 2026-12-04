# RDO Digital V12 — EGIS / CBA (piloto)

## Instalação e teste
1. Extraia o ZIP. Abra index.html no Chrome, com internet, e teste o login do perfil EGIS e do perfil CBA. Não é necessário recriar tabelas ou usuários.
2. EGIS: crie um RDO fictício e salve. Confira se aparece no histórico. CBA: entre em outra janela, abra o histórico, baixe Excel/PDF, edite apenas os dois comentários CBA e salve. EGIS: atualize o histórico e confira os comentários. Teste também o Excel mensal.
3. Após os testes e autorização da empresa, envie os cinco arquivos de código e o README à raiz do repositório existente; não envie o ZIP, documentos da obra ou senhas. O link GitHub Pages permanece o mesmo. Ctrl+F5 atualiza o navegador.

## Permissões e limites
- EGIS: cria e edita relatórios, lixeira, exportação de PDF, Excel individual e Excel mensal. CBA: consulta, exportação, edição exclusiva dos dois campos de comentários na tabela rdo_comentarios. A interface CBA não exibe lixeira nem formulários de criação/edição geral.
- O acesso ao servidor depende das regras RLS já configuradas; a interface não substitui essas regras. As políticas atuais permitem consulta ampla de arquivos e registros do projeto aos perfis autorizados, inclusive arquivos de versões antigas. A lixeira é lógica, não revoga o acesso direto a arquivos já armazenados. Não use dados reais antes de validar com a empresa.
- Excel e PDF baixados pelo histórico são regenerados com os comentários mais recentes; arquivos previamente armazenados podem ser versões anteriores. O Excel mensal é armazenado quando EGIS exporta; CBA gera o arquivo para download sem modificar o Storage.
- Sem importação direta de Excel e sem exclusão automática mensal nesta versão. Backup JSON e recuperação permanecem disponíveis para EGIS. A lixeira não apaga os arquivos físicos.
- A imagem pessoal de assinatura antes embutida no código foi removida para não distribuí-la no cliente público. Assinaturas cadastradas com autorização e guardadas no próprio registro podem ser exibidas; relatórios antigos que dependiam apenas da imagem embutida podem ser regenerados com iniciais. Preserve os documentos originais. A remoção na versão nova não apaga a imagem do histórico do GitHub. Verifique autorização para publicar código, modelo, logotipos e dados corporativos.
- Testado com respostas simuladas em Chromium: login dos dois perfis, gravação EGIS, geração de PDF e Excel, comentário CBA inserido e atualizado, Excel atualizado e sincronização de comentários. Não foi possível testar diretamente o Supabase real; valide usando os logins existentes e dados fictícios.
