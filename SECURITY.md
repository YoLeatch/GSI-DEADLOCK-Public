# Segurança e Transparência — Deadlock GSI

Este documento explica como o **Deadlock GSI (`Leatch - GSI`)** funciona em relação
à segurança, permissões do sistema, conexões de rede, privacidade e verificação de
integridade dos binários distribuídos.

## Versões suportadas

| Versão | Suporte de segurança |
|---|---|
| `v0.14.x` | Suportada |
| `v0.11.x – v0.13.x` | Legada — atualize para `v0.14.x` |
| `< v0.11.0` | Sem suporte (atualize para a versão mais recente) |

---

## Por que o Launcher solicita permissão de Administrador (UAC)?

O software funciona por meio de uma biblioteca local (`DeadlockGSI.dll`) que é
carregada dentro do processo `deadlock.exe` para ler o estado da partida em tempo
real (placar, almas, habilidades, itens, cooldowns, dano e tempo de jogo) e
exibir overlays no OBS.

No Windows, injetar/descarregar uma DLL em outro processo exige privilégios
elevados (UAC). Essa permissão é usada exclusivamente para:

- localizar o processo `deadlock.exe`;
- carregar e descarregar `DeadlockGSI.dll` de forma limpa (o mesmo fluxo da
  tecla **END** ou botão **Retirar**).

> Durante o beta, utilize apenas em ambiente de estudo ou partida privada, com o
> Deadlock iniciado com `-insecure` (VAC desativado).

---

## Conexões de rede e portas locais

### Portas locais (`127.0.0.1`)

Por padrão, todos os servidores locais escutam **apenas em loopback
(`127.0.0.1`)** — inacessíveis pela internet:

| Porta padrão | Componente | Finalidade |
|---|---|---|
| `31337` | `GsiServer` (DLL) | WebSocket/HTTP local de telemetria JSON (`ws://127.0.0.1:31337`). Só escuta em `0.0.0.0` se a variável `GSI_BIND_ALL=1` for definida manualmente. |
| `8790` | `OverlayServer` / `server.js` | HTTP, SSE e WebSocket (`/ws`, `/gsi-ws`, `/dump`, `/api/*`) para o painel de controle, inspeção de dump e overlays do OBS. |

Todos os endpoints locais e WebSockets validam os cabeçalhos `Origin` e
`Sec-Fetch-Site` (contra CSRF e Cross-Site WebSocket Hijacking); requisições
`POST` nos servidores de overlay exigem `Content-Type: application/json`, e
`Origin: null` só é aceito em leituras/`GET` e WebSockets somente leitura
(`/gsi-ws` e `31337`) para compatibilidade com OBS Browser Source (`file://`).

A interface do Launcher (WebView2) usa o host virtual local
`https://app.deadlockgsi.local/` — essa URL é interceptada em memória pelo
próprio executável e **não realiza requisições à internet**. O host restringe
navegações e mensagens IPC a essa origem e desativa DevTools e objetos de host.

### Conexões externas (saída)

| Destino | Quando é acionado | Dados enviados |
|---|---|---|
| `https://deadlock-gsi.dgleatch.workers.dev` (`/activate`, `/verify`, `/account/devices`, `/account/secondary/create`, `/account/secondary/revoke`, `/tunnel/provision`, `/assets/recipe`) | Ativação, verificação periódica de licença, aba **Conta → Dispositivos**, túnel automático ou sincronização de assets | Chave de licença, identificador de dispositivo em hash (`FNV-1a 64-bit` derivado do `MachineGuid` ou nome do computador, no formato `XXXX-XXXX-XXXX-XXXX`), nome do computador na ativação e porta local do overlay ao provisionar o túnel |
| `https://deadlock-gsi.dgleatch.workers.dev/reports` | **Opcional / sob demanda** — apenas quando o usuário envia o formulário **Reportar Bug / Melhoria** no Launcher | Categoria, nome informado, contato opcional, título, descrição, versão/SO, diagnóstico sanitizado (chaves `DLGSI-*` mascaradas e caminhos de usuário anonimizados) e somente os anexos marcados pelo usuário (último dump JSON do GSI, logs/resumo ou minidump recente da Steam/Deadlock até 1,5 MB e `%TEMP%\deadlock-gsi.log`), encaminhados por e-mail para `leatch.contato@gmail.com` |
| `https://api.github.com/repos/YoLeatch/GSI-DEADLOCK-Public/releases/latest` | Abertura do Launcher ou botão **Verificar atualizações** em **Ajuda** | Consulta pública GET (`If-None-Match` / `ETag`, sem token nem dados pessoais) para verificar se há versão mais recente |
| `https://github.com/YoLeatch/GSI-DEADLOCK-Public/releases/download/...` (`objects.githubusercontent.com` / `release-assets.githubusercontent.com`) | **Opcional** — apenas ao clicar em **Atualizar agora** no banner de atualização | Download do pacote `.zip` oficial e validação **obrigatória** contra `SHA256SUMS.txt` (SHA-256) antes da instalação; sem `SHA256SUMS.txt`, o Launcher redireciona para download manual no GitHub |
| `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe` | **Opcional** — apenas se você clicar para baixar/iniciar o túnel Cloudflare | Nenhum dado pessoal (apenas download HTTP padrão do binário oficial da Cloudflare) |
| Túnel Cloudflare (`*.leatch.xyz` automático por licença ou domínio próprio configurado por você) | **Opcional** — apenas enquanto o usuário ativa o Acesso Remoto / 2º OBS | Apenas tráfego do painel/overlays e telemetria da partida para o operador autorizado via token |
| `https://api.github.com/repos/ValveResourceFormat/ValveResourceFormat/releases/latest` | **Opcional** — apenas se o usuário licenciado executar a sincronização de assets em **Configurações** (receita validada online via `/assets/recipe`) | Consulta padrão à API do GitHub para baixar o Source 2 Viewer CLI oficial |
| `https://raw.githubusercontent.com/SteamTracking/GameTracking-Deadlock/master/game/citadel/pak01_dir/` | **Opcional** — apenas durante a sincronização manual de assets em **Configurações** | Download dos JSONs/VData públicos de referência do Deadlock |
| `https://fonts.googleapis.com` / `https://fonts.gstatic.com` | Carregamento da interface do Launcher e de overlays com fontes web | Requisição padrão de fontes CSS |

---

## O que o software NÃO faz / NÃO coleta

O Deadlock GSI **não**:

- lê, envia ou modifica arquivos pessoais do usuário, documentos, fotos ou
  área de transferência;
- coleta senhas, cookies de navegador, tokens de login (Steam, Discord ou
  outros) ou histórico de navegação;
- envia telemetria de uso ou relatórios de erro em segundo plano sem ação
  explícita do usuário (o envio de bug/logs em **Reportar** só acontece ao
  clicar em **Enviar relatório**);
- transmite o `MachineGuid` bruto do Windows (apenas um hash curto
  `XXXX-XXXX-XXXX-XXXX` usado para vincular a chave ao dispositivo);
- mantém serviços em segundo plano ocultos após fechar o Launcher e descarregar
  a DLL (`END` ou **Retirar**).

### Dados armazenados localmente

- Cache da licença protegido por **DPAPI** do Windows (ex.:
  `%APPDATA%\DeadlockGSI\license.json`);
- Configurações do usuário em `%LOCALAPPDATA%\DeadlockGSI\settings.json`;
- Apelidos locais de jogadores em `%LOCALAPPDATA%\DeadlockGSI\player_aliases.json`;
- Último dump local do jogo (sobrescrito periodicamente em partida, usado para
  anexo opcional no formulário **Reportar**) em
  `%LOCALAPPDATA%\DeadlockGSI\last_gsi_dump.json`;
- Log de diagnóstico em `%TEMP%\deadlock-gsi.log`.

---

## Por que o antivírus ou Windows SmartScreen pode alertar (falso positivo)?

Alertas de antivírus/SmartScreen em ferramentas desse tipo costumam ocorrer por
dois motivos técnicos conhecidos:

1. **Binário ainda sem assinatura digital EV (Code Signing)**: executáveis
   novos e não assinados recebem menor reputação inicial no SmartScreen;
2. **Injeção de DLL em processo de jogo**: técnicas como `VirtualAllocEx` /
   `CreateRemoteThread` / leitura de memória em processo são monitoradas por
   heurística de antivírus mesmo quando usadas para telemetria legítima e local.

Para reduzir falsos positivos de heurística e facilitar a auditoria, as
releases são distribuídas em um **`.zip` portátil** com os arquivos separados
lado a lado (`DeadlockGSI-Launcher.exe`, `DeadlockGSI.dll` e
`overlay_pack.bin`), sem embutir a DLL nem os assets compactados dentro do
executável do Launcher.

Para garantir que os arquivos recebidos não foram adulterados, sempre verifique
a assinatura **SHA-256** publicada junto à release.

---

## Como verificar a integridade de uma release

No PowerShell (Windows), execute no diretório onde baixou o pacote:

```powershell
Get-FileHash .\DeadlockGSI-v0.14.0-win64.zip -Algorithm SHA256
```

Compare o hash exibido com o arquivo `SHA256SUMS.txt` (ou a nota da release
oficial no repositório público). Quando disponível, cada release também inclui
o link do relatório correspondente no **VirusTotal** para o hash exato do
arquivo publicado.

> **Dica:** nunca baixe o executável de links espelhados ou terceiros fora dos
> canais oficiais de `YoLeatch`.

---

## Reporte de vulnerabilidades e auditoria

Se você encontrou uma falha de segurança, comportamento inesperado ou suspeita de
comprometimento, **não abra uma issue pública com detalhes exploráveis**.

Entre em contato de forma privada com o mantenedor:

- E-mail de contato: [leatch.contato@gmail.com](mailto:leatch.contato@gmail.com)
- GitHub: [https://github.com/YoLeatch](https://github.com/YoLeatch)
- Se o repositório público estiver habilitado com **Private Vulnerability
  Reporting**, use a aba **Security → Report a vulnerability**.

Para parceiros, organizadores de campeonatos ou especialistas em segurança que
desejem auditar o código-fonte completo em regime confidencial (NDA), entre em
contato pelo canal acima.
