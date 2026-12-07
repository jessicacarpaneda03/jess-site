# Concluir a revisão das respostas privadas/WhatsApp

Parte do trabalho já foi feita e ainda não foi salva no histórico. Este plano cobre o que falta, seguindo o texto anexado.

## Já feito
- Regras de voz, conteúdo, risco e fatos fixos agora ficam num só lugar, usado pelo formulador, pelo `formulate_reply` e pelo `suggest_quick_reply`.
- O `suggest_quick_reply` devolve só o texto para copiar. A referência ao modelo fica no retorno estruturado.
- Formulador: a descrição passou de 70/60 para 90/60 min.
- Respostas rápidas: o aviso do congresso e o do reajuste viraram mensagens reutilizáveis (mesmos IDs, ausência inativa). Foram corrigidas as afirmações sobre B1, "qualquer farmácia", "basta CPF" no exterior e idade mínima (agora 18+). Saíram o recibo com CID e o "entendo perfeitamente".

## Falta
1. Respostas rápidas: tirar os travessões restantes (229) e revisar o acolhimento automático nas variações antigas.
2. Sementes da biblioteca: reescrever as 10 mensagens na nova voz. Valor, Unimed, agradecimento e primeira vez seguem a direção do texto.
3. Scripts de WhatsApp do protocolo: passar para 1ª pessoa, sem "equipe", sem "especialista" e sem "Antes de qualquer coisa". No script de urgência, SAMU 192 e pronto-socorro vêm primeiro e o CVV entra como apoio.
4. Migração da biblioteca no navegador: atualizar só as mensagens padrão que não foram alteradas. As editadas, criadas, importadas e excluídas ficam como estão.
5. Validador: usar o mesmo texto de instruções da produção e incluir os casos de agradecimento, alteração de dose e risco imediato. Deixar de exigir 1ª pessoa em toda resposta.
6. Gerar de novo o pacote MCP, conferir o build e testar a migração. Publicar as funções e rodar o validador. Relatar à parte o que foi teste estático e o que foi geração real.

## Bloqueio
- O banco está pausado. Isso não impede a revisão, mas as funções que dependem dele (modelos personalizados, auditoria) só podem ser testadas depois de reativado.
