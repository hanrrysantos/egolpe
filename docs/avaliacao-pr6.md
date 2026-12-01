# Avaliação da síntese e dos roteiros por situação

Executada em 30/11/2026 com `npm run avaliar -- --modelo ambos --concorrencia 3`, no núcleo de análise e com a API real. O conjunto tem 105 mensagens sintéticas: 60 golpes, 10 suspeitas e 35 legítimas. Ainda não há prints. Os resultados individuais em JSON ficam em `avaliacao/resultados/`, que não é versionado.

| Métrica | Claude Haiku 5.5 | Claude Sonnet 5.5 |
|---|---:|---:|
| Acerto geral, nível exato | 66,7% (70/105) | 84,8% (89/105) |
| Acerto aceitável | 67,6% (71/105) | 86,7% (91/105) |
| Golpes identificados como golpe | 96,7% (58/60) | 96,7% (58/60) |
| Legítimas identificadas como seguras | 8,6% (3/35) | 62,9% (22/35) |
| Golpes marcados como seguros | 0 | 0 |
| Falhas técnicas | 0 | 0 |
| Tempo médio / p95 | 3,9 s / 5,5 s | 4,0 s / 5,3 s |

O Haiku, modelo padrão na época (depois trocado pelo Sonnet), marcou 32 das 35 mensagens legítimas como suspeitas. Os dois modelos marcaram dois golpes como suspeitos; `fc-01` (SMS de falsa central) aparece nos dois. O Sonnet também marcou `fp-05` (falso parente com pedido vago) como suspeito; o Haiku marcou `fc-04` (falsa central com Pix de alto valor) como suspeito. Os dois classificaram `su-07`, fora do escopo, como golpe em vez de suspeito.

Essas divergências pedem ajuste e nova medição antes de afirmar que o produto está calibrado para uso amplo. Não há execução anterior dos 105 casos com a API real para medir a diferença causada pelo prompt desta PR. A medição de 3 casos anterior não serve como comparação estatística.

A segunda revisão corrigiu apenas a frase fixa exibida quando um trecho menciona Pix com negação. Essa alteração não muda o prompt, a classificação, as evidências aceitas nem o nível do veredito; por isso, os números acima continuam representando a avaliação de classificação desta PR. Os dois exemplos de regressão foram incluídos nos testes automatizados.
