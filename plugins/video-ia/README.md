# Vídeo com IA

De uma ideia a cenas que combinam entre si e com a fala. Serve também para
corrigir só uma tomada ou conferir um trecho antes de encaixá-lo na edição.

## Usar só esta skill

No Claude Code, adicione o marketplace uma vez e instale somente o plugin desejado.

```text
/plugin marketplace add sismais/sismais-ai-plugins-public
/plugin install video-ia@sismais
```

Reabra a sessão. Experimente `/video-ia:video-ia Planeje um vídeo vertical de 15 s sobre uma oficina de cerâmica. Só roteiro, sem gerar.`

Também dá para instalar **sem marketplace**. Copie a pasta inteira
[skills/video-ia](skills/video-ia), incluindo `reference/`, para um dos
destinos abaixo na raiz do seu projeto. Abra uma nova sessão nessa pasta de projeto.
Se a ferramenta já encontra a skill, evite uma segunda cópia.

| Ambiente | Destino no projeto | Exemplo |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/video-ia/` | `/video-ia Monte a lista de planos para esta narração.` |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/video-ia/` | `$video-ia Compare as duas viradas com a mesma voz e indique onde cortar.` |
| [OpenCode](https://opencode.ai/docs/skills/) | `.opencode/skills/video-ia/` | `Use a skill video-ia para conferir se este insert tem 48 quadros a 24 fps.` |

O roteiro funciona só com texto. Para gerar, use os recursos disponíveis e
autorizados no ambiente. Para medir e comparar arquivos localmente, use
FFmpeg e ffprobe no PATH. A skill não inclui mídias, conta, créditos ou chaves.
