# BPF Digital • Gestão e Avaliação de UAN (RDC 275/2002)

Sistema web para gestão de estabelecimentos e avaliações temporais da **Lista de Verificação das Boas Práticas de Fabricação em Estabelecimentos Produtores/Industrializadores de Alimentos (Resolução ANVISA RDC nº 275/2002)**, adaptada para auditorias e pesquisas em **Unidades de Alimentação e Nutrição (UAN)**.

---

## 🚀 Acesso e Demonstração Online

O sistema está publicado e acessível diretamente no GitHub Pages:

👉 **[https://gabreudev.github.io/uan-nutri/](https://gabreudev.github.io/uan-nutri/)**

### Execução Local
Se preferir executar localmente, o servidor está na porta `3000`:
👉 **[http://localhost:3000](http://localhost:3000)** *(ou abra diretamente o arquivo `index.html` em qualquer navegador moderno)*.

---

## 🏛️ Nova Estrutura Hierárquica: Lugares $\rightarrow$ Múltiplas Avaliações

Na rotina profissional de consultoria e auditoria em UAN, uma unidade nunca recebe apenas uma visita estática. O ciclo preconizado pela vigilância sanitária é composto por **Diagnóstico Inicial**, **Implantação de Ações Corretivas** e **Reavaliações de Eficácia**.

O sistema reflete essa realidade em 4 níveis integrados:

```
[ 1. Hub de Lugares (UANs) ]
        │
        ├── Escolher um Lugar (ex: Hospital Universitário)
        │       ▼
        ├── [ 2. Linha do Tempo de Avaliações do Lugar ]
        │       ├── Avaliação 1: 10/03/2026 (Diagnóstico Inicial)  ──► 78,5% (G1)
        │       └── Avaliação 2: 15/04/2026 (Pós-Ações Corretivas) ──► 95,4% (G1) ↗ +16,9%
        │               │
        │               ├── Abrir Checklist
        │               ▼
        │       [ 3. Ambiente de Checklist e Diagnóstico (164 itens) ]
        │
        └── Comparar
                ▼
        [ 4. Matriz Comparativa ]
                ├── Comparação Temporal (Antes vs. Depois no mesmo lugar)
                └── Benchmarking (Confronto entre lugares distintos)
```

---

### 1. Hub de Lugares (Tela Inicial)
- Lista todos os estabelecimentos cadastrados (UAN A, UAN B, etc.).
- Cada card exibe:
  - Sigla/Código, Nome do Estabelecimento, Categoria e RT.
  - Total de avaliações realizadas no local.
  - Data e nota da avaliação mais recente com badge oficial da ANVISA.
  - **Indicador de evolução temporal automática**: se houver mais de uma inspeção, exibe o ganho percentual (ex: `↗ +16,9% de evolução`).
- Botão **`+ Novo Lugar`** para cadastrar novos estabelecimentos.
- Botão **`Ver Histórico`** para abrir as avaliações daquele local.

### 2. Histórico & Linha do Tempo do Lugar
- Visão focada exclusivamente no estabelecimento selecionado.
- Exibe o histórico de inspeções cronológicas (da mais recente para a mais antiga).
- Botão **`+ Nova Avaliação neste Lugar`**:
  - Permite criar uma nova inspeção do zero ou marcar a opção **"Copiar respostas da avaliação anterior"** (economiza tempo do auditor para registrar apenas o que foi alterado).
- Botão **`Comparar Evolução deste Lugar`**: confronta lado a lado as avaliações daquele local na tabela por blocos.

### 3. Ambiente de Checklist da Avaliação Ativa
- Breadcrumb de retorno rápido para o histórico do lugar.
- Scorecard com fórmulas oficiais da ANVISA:
  - **Itens Válidos**: $\text{SIM} + \text{NÃO}$ *(itens NA são excluídos)*
  - **Adequação Geral**: $\left(\frac{\text{SIM}}{\text{SIM} + \text{NÃO}}\right) \times 100$
  - **Classificação**: Grupo 1 (76-100%), Grupo 2 (51-75%), Grupo 3 (0-50%)
- Painel interativo com os **7 Blocos da RDC 275**: clicar em um bloco filtra o checklist.
- Checklist de **164 itens oficiais** com botões táteis `SIM`, `NÃO`, `NA` e registro de evidências/anotações.
- Botão de **Imprimir Relatório** formatado nos padrões ABNT/ANVISA com campos para assinatura do RT e do auditor.

### 4. Matriz Comparativa (Tabela da Pesquisa)
- Permite comparar:
  - **Evolução temporal do mesmo local** (ex: *UAN A Diagnóstico vs. UAN A Reavaliação*).
  - **Benchmarking entre locais diferentes** (ex: *UAN A vs. UAN B*).
  - Qualquer combinação arbitrária de avaliações selecionadas via caixas de seleção.
- Botões de **Copiar Tabela** (TSV compatível com Word/Excel) e **Exportar CSV**.

### 5. Exportar e Importar (compartilhar um lugar entre avaliadores)
- **Exportar**: no botão **Backup**, escolha *Todos os lugares* ou um lugar só e baixe o arquivo `.json`. No histórico de um lugar há também o botão **Exportar Lugar**.
- **Importar**: carregue um arquivo exportado por você ou por outra pessoa. Antes de importar, o app mostra o que é novo e o que já existe. Os lugares do arquivo **entram junto** com os seus, sem apagar nada.
- Para um lugar que você já tem, escolha:
  - **Juntar as avaliações** (padrão): as avaliações novas entram; se a mesma avaliação foi editada dos dois lados, fica a versão mais recente. Assim várias pessoas avaliam o mesmo lugar e trocam arquivos.
  - **Importar como cópia**: entra como outro lugar, separado.
  - **Substituir o meu** pelo do arquivo.
- Textos com `<` e `>` vindos de arquivos importados são trocados por `‹` e `›`, para um arquivo malicioso não conseguir rodar código no navegador de quem importa.

---

## ☁️ Banco de Dados em Nuvem: Google Drive AppData (Serverless & Privado)

A aplicação **não depende de nenhum banco de dados tradicional (SQL/NoSQL) ou servidor backend pago**. O banco de dados da aplicação é a pasta oculta de dados de aplicativo (**`appDataFolder`**) do próprio Google Drive do usuário.

```
[ Usuário / Auditor ] ──► [ BPF Digital (Web App) ]
                                 │
                                 ├── Cache Local (localStorage instantâneo 0ms)
                                 │
                                 ▼ (OAuth 2.0 / GIS)
               [ Google Drive do Usuário ]
                         │
                         └── [ appDataFolder (Pasta Oculta Privada) ]
                                   └── bpf_uan_database.json
```

### Principais Vantagens:
- **Zero Custo de Servidor**: Hospedagem estática (GitHub Pages / Vercel / Localhost) sem qualquer backend.
- **Sigilo e Privacidade Absoluta**: O escopo utilizado é exclusivo (`drive.appdata`). O aplicativo **NÃO** tem acesso aos seus arquivos pessoais do Drive e nenhuma outra pessoa ou aplicativo acessa os seus dados de auditoria.
- **Sincronização Automática**: Edições, novas UANs ou respostas no checklist salvam localmente com latência zero e sincronizam automaticamente na nuvem com *debounce* inteligente.
- **Multi-dispositivo**: Abra o sistema em qualquer computador, notebook ou tablet, conecte ao seu Google Drive e acesse seus estabelecimentos e relatórios imediatamente.

---

## 🔑 Client ID do Google

O Client ID do projeto **BPF Digital UAN** no Google Cloud (conta `bpcheckapp@gmail.com`) fica fixo em `js/drive-sync.js`, na constante `GOOGLE_CLIENT_ID`. Não há opção de trocá-lo pela interface nem por arquivo de ambiente.

O Client ID não é segredo: ele só identifica o app na tela de login do Google e só funciona nas origens autorizadas no cliente OAuth do projeto (`https://gabreudev.github.io` e `http://localhost:3000`). Se o app for publicado em outro endereço, adicione a nova origem em **Google Auth Platform > Clientes** no projeto.

---

## 🟢 Entrando com o Google

O acesso à aplicação exige uma conta Google: enquanto o usuário não entra, a tela de login cobre o sistema.

1. Abra a aplicação no navegador (ex: `http://localhost:3000`).
2. Clique em **Entrar com Google**.
3. Na janela do Google, escolha a sua conta e clique em **Permitir**.
4. A janela fecha, o sistema abre e o indicador no cabeçalho fica verde, com seu avatar, e-mail e a hora da última sincronização.

As alterações passam a ser salvas automaticamente no Google Drive da sua conta. Quem entra pela primeira vez recebe uma mensagem de boas-vindas e um lugar de exemplo, que pode ser excluído.

- **Sessão expirada:** o acesso do Google dura cerca de 1 hora. Se expirar durante o uso, o sistema continua aberto, as alterações ficam guardadas no navegador e o botão **Reconectar** no cabeçalho as envia ao Drive. Ao abrir o app de novo, a tela de login mostra **Continuar como <e-mail>**.
- **Sair:** no painel do Google Drive, o botão **Sair** envia o que estiver pendente, desconecta a conta e apaga os dados deste navegador. Eles continuam no Drive.
- **Outra conta:** ao entrar com uma conta diferente da anterior, os dados da conta anterior são apagados deste navegador antes de carregar os da nova.
