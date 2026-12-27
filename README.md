# Deadlock GSI — Repositório Público

Repositório público oficial do **Deadlock GSI (`Leatch - GSI`)** para
transparência, documentação de segurança, publicação de arquivos não sensíveis
de overlays e distribuição verificada de **Releases**.

> O código-fonte interno do Launcher, da DLL e da infraestrutura de
> licenciamento permanece em repositório privado. Consulte [`LICENSE`](LICENSE)
> e [`SECURITY.md`](SECURITY.md) para detalhes.

---

## O que você encontra aqui

- [`SECURITY.md`](SECURITY.md) — explicação sobre permissão de Administrador
  (UAC), todas as portas locais e conexões de rede realizadas, privacidade,
  falsos positivos de antivírus e como verificar releases.
- [`LICENSE`](LICENSE) — licença proprietária (**Todos os Direitos
  Reservados**).
- `overlay/` — arquivos HTML, CSS, JavaScript e dados JSON públicos dos
  overlays (sem os ativos gráficos binários extraídos do jogo).
- `EXPORT_MANIFEST.json` — manifesto com tamanho e hash **SHA-256** de cada
  arquivo sincronizado nesta publicação.

> **Nota sobre ativos de terceiros:** imagens, ícones e fontes extraídos do
> **Deadlock** (`overlay/assets/`) pertencem à Valve Corporation e **não** são
> distribuídos neste repositório.

---

## Verificação de Releases (SHA-256)

Ao baixar uma release oficial, valide a integridade no PowerShell (Windows):

```powershell
Get-FileHash .\DeadlockGSI-Launcher.exe -Algorithm SHA256
```

Compare o valor com o `SHA256SUMS.txt` anexado na release e, quando disponível,
com o link do relatório correspondente no **VirusTotal**.

---

## Segurança e Contato

Encontrou uma vulnerabilidade ou precisa solicitar auditoria confidencial (NDA)?
Use **Security → Report a vulnerability** neste repositório ou entre em contato
via GitHub: [https://github.com/YoLeatch](https://github.com/YoLeatch).
