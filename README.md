# Deadlock GSI — Repositório Público

Repositório público oficial do **Deadlock GSI (`Leatch - GSI`)** para
transparência, documentação de segurança, guia de consumo da API local,
publicação de arquivos não sensíveis de overlays e distribuição verificada de
**Releases**.

> O código-fonte interno do Launcher, da DLL e da infraestrutura de
> licenciamento permanece em repositório privado. Consulte [`LICENSE`](LICENSE)
> e [`SECURITY.md`](SECURITY.md) para detalhes.

---

## O que você encontra aqui

- **Releases oficiais (`DeadlockGSI-vX.Y.Z-win64.zip`)** — pacote portátil com o
  Launcher, `DeadlockGSI.dll`, `overlay_pack.bin` (todos os overlays para OBS) e
  `SHA256SUMS.txt` para validação de integridade.
- **Documentação da API local** — guia completo dos endpoints HTTP/WebSocket/SSE
  (`GsiServer` e `OverlayServer`), schema do payload `GAME_STATE` e exemplos
  prontos em JavaScript/OBS, Node.js, Python e PowerShell/`curl`.
- **Guia de assets e compatibilidade** — onde colocar logos dos times/campeonato
  (`%LOCALAPPDATA%\DeadlockGSI\overlay\assets\`) e o código de configuração do
  mod **QOL** necessário para o overlay GSI.
- [`SECURITY.md`](SECURITY.md) — explicação sobre permissão de Administrador
  (UAC), todas as portas locais e conexões de rede realizadas, privacidade,
  falsos positivos de antivírus e como verificar releases.
- [`LICENSE`](LICENSE) — licença proprietária (**Todos os Direitos
  Reservados**).
- `overlay/` — arquivos HTML, CSS, JavaScript e dados JSON públicos dos
  overlays (overlay principal/estendido, Topbar HUD, tabelas de Almas/Dano/KP,
  gráficos de Almas/Dano, palco e `/dump`).
- `EXPORT_MANIFEST.json` — manifesto com tamanho e hash **SHA-256** de cada
  arquivo sincronizado nesta publicação.

> **Nota sobre ativos de terceiros:** imagens, ícones e fontes extraídos do
> **Deadlock** (`overlay/assets/panorama/`) pertencem à Valve Corporation e
> **não** são distribuídos neste repositório.

---

## Consumindo a API do Leatch - GSI (com o jogo injetado)

Quando o **Deadlock** está em execução e o Launcher injeta a biblioteca
`DeadlockGSI.dll`, a própria DLL expõe uma API local em loopback (`127.0.0.1`)
com o estado da partida atualizado a aproximadamente **100 ms (~10 Hz)**.

### Pré-requisitos

1. **Deadlock** aberto (durante o beta, utilize em ambiente de estudo/partida
   privada com `-insecure`).
2. **Launcher (`DeadlockGSI-Launcher.exe`)** com licença ativa neste PC.
3. DLL **`DeadlockGSI.dll`** injetada (status verde na aba **GSI & Jogo**).
4. *(Opcional)* Servidor de overlays iniciado (`http://127.0.0.1:8790`) caso
   queira usar a página `/dump`, `/api/status`, `/api/events` ou o relay
   `/gsi-ws`.

---

### Endpoints locais

#### 1. Servidor direto da DLL (`GsiServer`, porta padrão `31337`)

| Protocolo / Rota | Descrição |
|---|---|
| `ws://127.0.0.1:31337` | **Stream principal (WebSocket)** — envia um objeto JSON `GAME_STATE` a cada ~100 ms enquanto houver partida/estado ativo. |
| `GET http://127.0.0.1:31337/` | Snapshot JSON mais recente (`GAME_STATE`, ou `{"status":"waiting_match"}` fora de partida). |
| `GET http://127.0.0.1:31337/state` | Alias para `/`. |
| `GET http://127.0.0.1:31337/api/state` | Alias para `/`. |

**Regras de segurança e respostas HTTP:**

- Sem licença ativa, os endpoints HTTP retornam **HTTP `403`** e o WebSocket
  envia `{"status":"license_required",...}`.
- Validação de `Origin` (CSRF/CSWSH):
  - Clientes nativos sem cabeçalho `Origin` (Python, Node.js, C#, Go, `curl`,
    PowerShell) são aceitos normalmente.
  - Navegadores só são aceitos com origem `http://127.0.0.1:*`,
    `http://localhost:*` ou `http://[::1]:*`.
  - `Origin: null` é aceito em **leituras (`GET`/`HEAD`) e WebSocket** para
    compatibilidade com OBS Browser Source (`file://`).
- Todas as respostas HTTP incluem `Cache-Control: no-store`.

#### 2. Servidor de Overlays opcional (`OverlayServer`, porta padrão `8790`)

| Protocolo / Rota | Descrição |
|---|---|
| `GET http://127.0.0.1:8790/dump` | Página de inspeção em tempo real com 100% do payload, filtros, modo `Formatado` / `JSON Bruto` / `Dividido`, cópia rápida e download `.json`. |
| `GET http://127.0.0.1:8790/api/status` | Retorna estado do servidor, porta ativa, captura e **`gsi_url`** (URL WebSocket já resolvida, inclusive com túnel remoto). |
| `GET http://127.0.0.1:8790/api/card-order` | Ordem atual dos cards por time (`amber`/`sapphire`), `lane_pairs_locked` e `lane_source`. |
| `GET http://127.0.0.1:8790/api/events` | Stream **SSE** (`text/event-stream`) com estado de captura, overlays e dano acumulado. |
| `ws://127.0.0.1:8790/gsi-ws` | Relay WebSocket **somente leitura** do stream `GAME_STATE` bruto. Quando usado via túnel Cloudflare, passe `?token=<stage_token>`. |

#### Configuração de portas e acesso em rede local (LAN)

- As portas podem ser alteradas em **Configurações** no Launcher (gravadas em
  `%LOCALAPPDATA%\DeadlockGSI\settings.json`):
  - `gsi_port` (padrão `31337`)
  - `overlay_port` (padrão `8790`)
- Por padrão, a DLL escuta **apenas em `127.0.0.1`**. Para consumir a porta do
  `GsiServer` a partir de outra máquina na mesma rede local, defina a variável
  de ambiente `GSI_BIND_ALL=1` antes de injetar a DLL (recomendado apenas em
  redes privadas/confiáveis).

---

### Estrutura do payload `GAME_STATE`

> **Atenção para JavaScript/JSON:** campos de 64 bits (`steam_id`, `match_id` e
> entradas de `equipped_item_ids`) são serializados como **strings** para
> evitar perda de precisão acima de `2^53 - 1`.

#### Raiz (`GAME_STATE`)

| Campo | Tipo | Descrição |
|---|---|---|
| `type` | `string` | Sempre `"GAME_STATE"`. |
| `schema_revision` | `string` | Revisão de referência dos offsets do `client.dll`. |
| `entity_system` | `string` | Endereço hexadecimal de `CGameEntitySystem`. |
| `entity_system_valid` | `bool` | Indica se o probe do `CGameEntitySystem` está válido. |
| `match_time` | `number` | Tempo decorrido da partida em segundos. |
| `game_time` | `number` | Relógio interno `GameTime_t` (descontando pausas). |
| `state` | `int` | Código numérico `EGameState` (`0..11`). |
| `state_name` | `string` | Nome legível do estado (`in_progress`, `postgame`, etc.). |
| `winning_team` | `int` | Time vencedor (`2` Amber, `3` Sapphire, `-1` ou `0` em andamento). |
| `amber_gold` / `sapphire_gold` | `int` | Almas totais de cada time. |
| `match_id` | `string` | ID da partida (`uint64` em string). |
| `lane_pairs_locked` | `bool` | `true` quando as duplas de lane foram travadas. |
| `lane_source` | `string` | Origem da detecção de lane: `""`, `"assigned_live"`, `"assigned_locked"`, `"position_calibrated"` ou `"proximity"`. |
| `key_events` | `object` | Contadores monotônicos de atalhos: `{ toggle, reset }` (padrão `F9`/`F10`). |
| `objectives` | `object` | Temporizadores de objetivos: `rift` (`mode`, `earliest_sec`, `latest_sec`, `remaining_sec`, `text`, `source`) e `midboss` (`state`, `remaining_sec`, `claim_count`, `has_rejuv`, `text`, `source`). |
| `spectating` | `object` | Estado do espectador: `{ active, player_id, steam_id, mode }`. |
| `quickbuy` | `object` | Quickbuy do jogador local ou espectado: `{ queue[], sell_queue[], count, total_cost, auto_purchase, auto_queue_build }`. |
| `players` | `array` | Lista de jogadores presentes na partida. |

#### Cada jogador em `players[]`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | `int` | Índice da entidade `CCitadelPlayerController`. |
| `steam_id` | `string` | SteamID64 em string. |
| `name` / `display_name` | `string` | Nome original da Steam e apelido local (ou `name`). |
| `hero` / `hero_id` | `string` / `int` | Nome e ID do herói. |
| `team` | `int` | `2` = Amber, `3` = Sapphire. |
| `lane_pair` / `lane_order` | `int` | Índice da dupla (`0` Esq, `1` Meio, `2` Dir; `-1` indefinido) e ordem (`0..5`). |
| `assigned_lane` | `int?` | Lane atribuída pelo jogo (`1` Esq, `4` Meio, `6` Dir). Omitido se `<= 0`. |
| `pos` | `object?` | Posição 3D `{ x, y, z }` quando disponível. |
| `level`, `kills`, `deaths`, `assists` | `int` | Nível e KDA. |
| `gold` | `int?` | Almas não gastas (omitido se indisponível). |
| `networth` | `int` | Patrimônio total de almas. |
| `health` / `max_health` | `int` | Vida atual e máxima. |
| `alive` | `bool` | Se o jogador está vivo. |
| `is_local` / `is_spectated` | `bool` | Indica jogador local e alvo atual da câmera de espectador. |
| `has_rejuvenator` | `bool` | Se possui o buff do Rejuvenator. |
| `powerups` / `powerup_details` | `array` | Buffs ativos (`"gun"`, `"spirit"`, `"stamina"`, `"survival"`, `"souls"`) e detalhes `{ name, duration, remaining, permanent }`. |
| `respawn_time` / `respawn_remaining` / `respawn_at` | `number` | Tempo restante para renascer e instante alvo. |
| `last_hits` / `hero_damage` | `int` | Last hits e dano total em heróis. |
| `ability_damage` / `item_damage` | `array` | Breakdown por fonte: `{ token, id, name, damage, hits, slot? }`. |
| `skills` / `abilities` / `items` | `array` | Habilidades de assinatura (slots `0..3`), outras habilidades e itens (`upgrade_*`/slots `4..7`). Cada entrada traz `{ id, name, category, tier, slot, upgrade_level, upgrade_bits, unlocked, cooldown_remaining, cooldown_duration, charge_recharge_remaining, charge_recharge_duration, charges, is_ready, channeling, toggle_state, active_reason_bits }`. |
| `quickbuy` / `quickbuy_sell` | `array` | Fila de compra/venda do jogador (`{ token, id, item_id, name, category, tier, cost }`). Replicado pelo servidor apenas para jogador local e alvo espectado. |
| `equipped_item_ids` | `string[]` | IDs de 64 bits dos itens equipados (strings). |

#### Tabelas de referência rápida

**`EGameState` (`state` / `state_name`):**

| Valor | `state_name` | Valor | `state_name` |
|---:|---|---:|---|
| `0` | `invalid` | `6` | `pregame_wait` |
| `1` | `init` | `7` | `in_progress` |
| `2` | `waiting_for_players` | `8` | `postgame` |
| `3` | `hero_selection` | `9` | `postgame_play_of_the_game` |
| `4` | `match_intro` | `10` | `abandoned` |
| `5` | `wait_for_map` | `11` | `end` |

**`assigned_lane` (geometria oficial do mapa):**
- `1` = Esquerda (Yellow) → `lane_pair = 0`
- `4` = Meio (Blue) → `lane_pair = 1`
- `6` = Direita (Green) → `lane_pair = 2`

**`EAbilitySlots_t` (`slot`):**
- `0..2`: Habilidades básicas · `3`: Ultimate · `4..7`: Itens ativos ·
  `8..15`: Movimento · `17..19`: Inatas · `20..22`: Armas · `23`: Nenhum

**`ObserverMode_t` (`spectating.mode`):**
- `0`: `NONE` · `1`: `FIXED` · `2`: `IN_EYE` · `3`: `CHASE` · `4`: `ROAMING`

---

### Exemplos prontos de consumo

#### 1. Browser / OBS Browser Source (JavaScript)

```html
<script>
  let gsiUrl = 'ws://127.0.0.1:31337';

  async function resolveUrl() {
    if (!/^https?:$/.test(location.protocol)) return;
    try {
      const res = await fetch('/api/status', { cache: 'no-store' });
      const st = await res.json();
      if (st.gsi_url) gsiUrl = st.gsi_url;
    } catch {}
  }

  async function connect() {
    await resolveUrl();
    const ws = new WebSocket(gsiUrl);

    ws.onmessage = (ev) => {
      const data = JSON.parse(ev.data);
      if (data.type !== 'GAME_STATE') return;
      console.log(
        `[${data.state_name}] ${data.match_time.toFixed(1)}s | ` +
        `Amber ${data.amber_gold} vs ${data.sapphire_gold} Sapphire | ` +
        `${data.players.length} jogadores`
      );
    };

    ws.onclose = () => setTimeout(connect, 1500);
    ws.onerror = () => ws.close();
  }

  connect();
</script>
```

#### 2. Node.js (22+ com `WebSocket` e `fetch` nativos)

```js
// Snapshot HTTP único
const res = await fetch('http://127.0.0.1:31337/state');
const snapshot = await res.json();
console.log('Estado atual:', snapshot.state_name ?? snapshot.status);

// Stream em tempo real
const ws = new WebSocket('ws://127.0.0.1:31337');
ws.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  if (data.type !== 'GAME_STATE') return;
  for (const p of data.players) {
    console.log(p.hero, p.display_name, `${p.kills}/${p.deaths}/${p.assists}`, p.networth);
  }
});
```

#### 3. Python (`websockets` + `urllib.request`)

```python
import asyncio
import json
import urllib.request
import websockets

# Leitura HTTP pontual
with urllib.request.urlopen("http://127.0.0.1:31337/state", timeout=2) as resp:
    snapshot = json.loads(resp.read().decode("utf-8"))
print("Snapshot:", snapshot.get("state_name") or snapshot.get("status"))

# Stream WebSocket
async def listen():
    async with websockets.connect("ws://127.0.0.1:31337") as ws:
        async for raw in ws:
            data = json.loads(raw)
            if data.get("type") != "GAME_STATE":
                continue
            print(
                f"{data['match_time']:.1f}s | "
                f"Amber={data['amber_gold']} Sapphire={data['sapphire_gold']} | "
                f"players={len(data['players'])}"
            )

asyncio.run(listen())
```

#### 4. PowerShell / `curl`

```powershell
# Snapshot via PowerShell
Invoke-RestMethod http://127.0.0.1:31337/state | ConvertTo-Json -Depth 4

# Snapshot via curl
curl.exe -s http://127.0.0.1:31337/state
```

---

## Onde o Launcher procura assets dos overlays (logos dos times e do campeonato)

No modo portátil/instalado padrão, o servidor de overlays lê os arquivos em:

```text
%LOCALAPPDATA%\DeadlockGSI\overlay\
```

*(Em ambiente de desenvolvimento, se existir uma pasta `overlay\` no diretório
pai de onde o executável está, ela é usada no lugar de `%LOCALAPPDATA%`.)*

| Tipo de asset | Pasta padrão | Observações |
|---|---|---|
| **Logos dos times** (`logo1` / `logo2` na Topbar HUD) | `%LOCALAPPDATA%\DeadlockGSI\overlay\assets\team-logos\` | Informe apenas o nome do arquivo no painel (**HUD Control → Topbar HUD**) ou na query string (`?logo1=time_a.png&logo2=time_b.svg`). Sem extensão, o overlay assume `.png`. Formatos aceitos: `.png`, `.svg`, `.webp`, `.jpg`, `.jpeg` e `.gif`. Também aceita URLs `https://`, `data:` URI ou caminhos relativos (`../assets/...`). |
| **Logo do campeonato / assets personalizados** | `%LOCALAPPDATA%\DeadlockGSI\overlay\assets\` | Coloque imagens personalizadas do evento (banners, ícones, fundos ou logo do campeonato) nesta pasta para referenciá-las nos overlays. Na Topbar HUD atual o bloco lateral de branding fica removido (placar centralizado); o título do campeonato/fase é exibido abaixo do relógio pelo campo `stage` (ex.: `Grande Final - MD5`). |
| **Assets extraídos do jogo (Deadlock)** | `%LOCALAPPDATA%\DeadlockGSI\overlay\assets\panorama\` | Gerenciados automaticamente pela sincronização de assets (**AssetSync**) do Launcher a partir da instalação local do Deadlock. |

---

## Configuração do mod QOL para o overlay GSI

Caso utilize o mod **QOL**, importe o código de configuração abaixo para
garantir compatibilidade com o overlay GSI:

```text
[QOL-4-1-1]:UQGRBIO7FNIPEQ9BPAGGCqQCDCDoA4gBVHSxA0ABBQktAQVk3bccXw
```

---

## Verificação de Releases (SHA-256)

Ao baixar uma release oficial, valide a integridade no PowerShell (Windows):

```powershell
Get-FileHash .\DeadlockGSI-Launcher.exe -Algorithm SHA256
```

Compare o valor com o `SHA256SUMS.txt` anexado na release e, quando disponível,
com o link do relatório correspondente no **VirusTotal**.

---

## Segurança, Suporte e Contato

Encontrou um bug, crash, sugestão de melhoria ou vulnerabilidade?

- **Pelo Launcher:** abra a opção **Reportar** na tela **Início** (ou em
  **Ajuda → Reportar bug / melhoria**) para enviar a descrição junto com os
  logs e dump da partida.
- **E-mail de contato:** [leatch.contato@gmail.com](mailto:leatch.contato@gmail.com)
- **GitHub:** [https://github.com/YoLeatch](https://github.com/YoLeatch)
- **Vulnerabilidades:** use **Security → Report a vulnerability** neste
  repositório ou envie um e-mail privado para
  [leatch.contato@gmail.com](mailto:leatch.contato@gmail.com) (auditorias sob
  NDA também podem ser solicitadas pelo mesmo canal).
