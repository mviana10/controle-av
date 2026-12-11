# Controle AV - Gestão de Equipamento de Áudio, Vídeo e Iluminação

Sistema demonstrativo para controle de entrada, saída, movimentação e gestão de equipamentos audiovisuais,
devolução, manutenção e inventário de equipamentos de Áudio, Vídeo e Iluminação,
com rastreabilidade individual por leitura de código de barras.

## Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + NestJS (API REST)
- **Banco de dados**: PostgreSQL + Prisma ORM
- **Orquestração**: Docker Compose
- **Interface**: layout responsivo para desktop e celular
- **Autenticação**: JWT com senha armazenada em hash bcrypt
- **Inventário**: Cadastro e rastreabilidade individual dos equipamentos

## Pré-requisitos

- [Docker](https://docs.docker.com/engine/install/) e [Docker Compose](https://docs.docker.com/compose/install/) instalados (no Linux, `docker compose` já vem junto do Docker Engine nas versões recentes)
- Nenhuma outra dependência precisa ser instalada na máquina — Node, PostgreSQL etc. rodam todos dentro dos contêineres

## Como rodar

```bash
# na raiz do projeto (onde está o docker-compose.yml)
docker compose up
```

Na primeira execução, o Docker vai:
1. Subir o PostgreSQL e aguardar ele ficar saudável (`healthcheck`)
2. Instalar as dependências do backend, gerar o cliente Prisma, aplicar as migrations e rodar o seed (categorias padrão + usuário administrador)
3. Instalar as dependências do frontend e subir o servidor de desenvolvimento

### Acessos iniciais de desenvolvimento

As credenciais iniciais são definidas pelas variáveis de ambiente
utilizadas no processo de seed. Configure senhas próprias antes
de executar o projeto.

Troque as credenciais padrão antes de qualquer utilização real.

## Primeira execução — gerando a migration inicial

O `docker-compose.yml` já está configurado para rodar `prisma migrate deploy`, que **aplica**
migrations existentes mas não as **cria**. Como este é um projeto novo, gere a primeira
migration antes do primeiro `docker compose up` (só precisa fazer isso uma vez):

```bash
cd backend
npm install
npx prisma migrate dev --name init
cd ..
docker compose up
```

Isso cria a pasta `backend/prisma/migrations/` com o SQL da estrutura inicial do banco,
que o Docker vai aplicar automaticamente a partir de então — inclusive em outras máquinas
(ex.: no servidor de produção, sem precisar repetir esse passo manual).

> Se preferir gerar a migration já dentro do Docker (sem instalar Node localmente):
> ```bash
> docker compose run --rm backend npx prisma migrate dev --name init
> ```

## Estrutura do projeto

```
sesc-av/
├── docker-compose.yml
├── backend/                    # API NestJS
│   ├── prisma/
│   │   ├── schema.prisma       # modelo de dados completo
│   │   └── seed.ts             # categorias padrão + usuário admin
│   └── src/
│       ├── equipamentos/       # cadastro + busca por código de barras
│       ├── categorias/
│       ├── programacoes/       # eventos, geração automática de número (#0001, #0002...)
│       ├── movimentacoes/      # saída e retorno — o núcleo do sistema
│       ├── avarias/
│       ├── manutencoes/        # preventiva e corretiva
│       ├── inventarios/        # conferência física em massa
│       ├── historico/          # log central, nunca editado manualmente
│       └── usuarios/
└── frontend/                   # React + TypeScript
    └── src/
        ├── api/client.ts       # cliente HTTP tipado para toda a API
        └── pages/               # uma página por módulo (mesma navegação do mockup)
```

## Fluxo principal do sistema

1. **Equipamentos**: cadastro com código de barras único e patrimônio único
2. **Programações**: criar um evento (ex.: "Show Noite Cultural") — gera número sequencial automático
3. **Saída / Separação**: abrir a programação pelo número, escanear cada equipamento — cada leitura já registra a saída e muda o status do equipamento para "Em Uso"
4. **Retorno / Checklist**: abrir a mesma programação, marcar a condição de cada item (OK / Avariado / Extraviado / Manutenção) — condições diferentes de OK abrem avaria e manutenção automaticamente
5. **Inventário**: escanear os equipamentos fisicamente presentes num local — o sistema calcula sozinho o que não foi encontrado
6. **Manutenção**: acompanhar chamados abertos, em andamento e concluídos
7. **Histórico**: toda movimentação de todo equipamento, em ordem cronológica
8. **Relatórios**: acessados dentro da tela de Histórico, com resumo de equipamentos, movimentações, manutenções abertas e inventários

A tela Histórico possui consulta completa por período, equipamento, tipo de movimento,
usuário e texto de descrição. O botão **Imprimir / PDF** abre uma versão pronta para impressão
ou salvamento como PDF pelo navegador. O botão **Exportar Excel** baixa um arquivo CSV com
codificação compatível com Excel.

Programações podem ser classificadas por tipos configuráveis. O administrador pode criar e
editar tipos na aba **Tipos de programação**, em **Configurações**; os tipos padrão são
**Permanente** e **Rotativa** e aparecem automaticamente nos formulários de criação e edição.
Na tela de Programações, administradores e operadores podem editar os dados; somente o
administrador pode excluir. A exclusão é recusada quando existem movimentações vinculadas,
preservando a rastreabilidade.

## Inventário inicial importado

 Para cada item, o campo foi usado como patrimônio e código de barras, junto com a descrição e a
localização informadas no relatório. Os itens foram cadastrados com status inicial disponível
e categoria Microfones.

## Edição de equipamentos

Ao clicar em um card de equipamento, o sistema abre o popup de detalhes. Usuários
administradores e operadores podem selecionar **Editar** para abrir o formulário de edição,
alterar dados cadastrais, status, localização, observações e foto, e salvar as alterações.
O patrimônio e o código de barras permanecem como identificadores do item. Usuários de
consulta visualizam os detalhes, mas não possuem o botão de edição e não podem alterar o
cadastro pela API.

Na separação, o sistema registra o checklist de saída e permite indicar o responsável pela
utilização. No retorno, a leitura do código de barras localiza o item pendente antes da
conferência da condição e do checklist. O retorno representa a entrada do equipamento no
depósito e registra o responsável pela conferência.

Nas telas de Saída/Separação e Retorno/Checklist, a programação pode ser localizada pelo
nome do evento ou pelo número. O campo apresenta uma lista suspensa com as programações
cadastradas para facilitar a seleção.

## Login e responsáveis

O acesso ao sistema exige login simples e senha. Cada saída e retorno registra automaticamente o usuário
autenticado como responsável, sem aceitar que o navegador escolha outro operador. O perfil
**administrador** pode criar e editar usuários; o perfil **tecnico** opera os fluxos de
estoque; e o perfil **consulta** é destinado a visualização.

Regras de acesso: o administrador possui acesso completo; o operador pode consultar,
cadastrar equipamentos, programações, manutenções e inventários, além de registrar saídas
e retornos; o usuário de consulta pode apenas visualizar os dados. A API aplica essas regras
no guard de autenticação, independentemente dos botões exibidos na interface.

As rotas da API usam token JWT e a chave `JWT_SECRET` deve ser fornecida por secret manager
em produção. O valor presente no `docker-compose.yml` é apenas um placeholder de desenvolvimento.

## Fotos de equipamentos

O cadastro de equipamentos aceita uma foto (JPG/PNG/WEBP, até 5MB). O arquivo é enviado
para `POST /api/equipamentos/upload-foto` (armazenado em `backend/uploads/`, servido
publicamente em `/uploads/...`) e a URL retornada é salva no campo `fotoUrl` do
equipamento. Clicar em qualquer card na tela de Equipamentos abre um popup com a foto
ampliada e abas de Dados Gerais, Histórico e Manutenções daquele item.

Quando vários equipamentos possuem o mesmo modelo, uma foto já cadastrada pode ser
selecionada no campo **Ou selecione uma foto já cadastrada**. O sistema reutiliza a mesma
URL da imagem para os patrimônios diferentes, sem fazer novo upload ou duplicar o arquivo.

> Em produção, troque o armazenamento local (`backend/uploads/`) por um serviço de
> objetos (Azure Blob Storage, S3 etc.) — o disco do contêiner não é persistente entre
> deploys.

## Identidade visual e interface mobile

O cabeçalho da aplicação exibe **CONTROLE AV** e, abaixo, **Gestão de Ativos Audiovisuais**.
Em telas pequenas, a navegação usa um menu lateral sobreposto e o conteúdo ocupa
corretamente o espaço abaixo do cabeçalho, sem criar rolagem horizontal.

## Testando a API diretamente (sem o frontend)

```bash
# Cadastrar um equipamento
curl -X POST http://localhost:3000/api/equipamentos \
  -H "Content-Type: application/json" \
  -d '{"codigoBarras":"7891234560231","patrimonio":"PAT-0231","descricao":"Microfone Shure SM58","marca":"Shure","modelo":"SM58"}'

# Buscar por código de barras (o mesmo endpoint usado pelo leitor)
curl http://localhost:3000/api/equipamentos/scan/7891234560231

# Criar uma programação
curl -X POST http://localhost:3000/api/programacoes \
  -H "Content-Type: application/json" \
  -d '{"nomeEvento":"Show Noite Cultural","dataEvento":"2026-08-25","local":"Teatro Central"}'
```

## Próximos passos sugeridos

- **Autenticação corporativa**: avaliar integração futura Microsoft Entra ID (SSO), mantendo o login local simples como alternativa
- **Leitura por câmera em campo**: adicionar `html5-qrcode` ou `ZXing-js` no frontend para técnicos sem leitor USB/Bluetooth dedicado
- **Modo offline**: Service Worker + fila local (IndexedDB) no frontend, para o depósito com sinal de rede instável
- **Relatórios exportáveis**: endpoint de exportação em Excel/PDF no backend (ex.: `exceljs`, `puppeteer` ou `pdfkit`)
- **Deploy**: publicar as imagens Docker em um registry de contêineres e apontar o `docker-compose.yml` de produção para um PostgreSQL gerenciado (backup automático)

## Observação sobre este pacote

O código foi validado neste ambiente: `npm install`, checagem de tipos (`tsc --noEmit`) e
`vite build` do frontend rodaram sem erros. A única etapa que não pôde ser validada aqui foi
o download do binário do *query engine* do Prisma, bloqueado pela política de rede deste
sandbox de desenvolvimento — isso **não** é um problema do código; ao rodar `docker compose up`
numa máquina com acesso normal à internet, esse download acontece automaticamente.
