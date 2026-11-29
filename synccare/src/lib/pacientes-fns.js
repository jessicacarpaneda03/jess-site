import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { nomeDoPaciente, nomeValido, normalizaNome } from "@/lib/nomePaciente";

const asLista = (resultado) => (Array.isArray(resultado) ? resultado : resultado?.items || []);

// Junta nomes que são a mesma pessoa ("Thalita Mayara" dentro de "Thalita Mayara Musa").
function agrupar(atendimentos, idsPacientes, filtro) {
  const grupos = new Map();

  atendimentos.forEach((a) => {
    if (a.paciente_id && idsPacientes.has(a.paciente_id)) return;
    if (filtro?.length && !filtro.includes(a.paciente_nome)) return;
    const nome = nomeDoPaciente(a.paciente_nome);
    if (!nomeValido(nome)) return;
    const chave = normalizaNome(nome);
    const grupo = grupos.get(chave) || { nome, itens: [] };
    if (nome.length > grupo.nome.length) grupo.nome = nome;
    grupo.itens.push(a);
    grupos.set(chave, grupo);
  });

  const ordenados = [...grupos.values()].sort(
    (a, b) => normalizaNome(b.nome).split(" ").length - normalizaNome(a.nome).split(" ").length
  );

  const finais = [];
  ordenados.forEach((grupo) => {
    const palavras = new Set(normalizaNome(grupo.nome).split(" "));
    const alvo = finais.find((final) => {
      const doFinal = new Set(normalizaNome(final.nome).split(" "));
      return palavras.size >= 2 && [...palavras].every((palavra) => doFinal.has(palavra));
    });
    if (alvo) alvo.itens.push(...grupo.itens);
    else finais.push(grupo);
  });

  return finais;
}

// Cria a ficha dos pacientes que só existem como consulta e vincula os atendimentos.
export const cadastrarPacientesSemCadastro = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ nomes: z.array(z.string().max(200)).max(200).optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const pacientes = asLista(await base44.entities.Paciente.list({ limit: 500 }));
    const porNome = new Map(pacientes.map((p) => [normalizaNome(p.nome), p]));
    const atendimentos = asLista(await base44.entities.Atendimento.list({ limit: 500 }));
    const grupos = agrupar(atendimentos, new Set(pacientes.map((p) => p.id)), data.nomes);

    let criados = 0;
    const vinculos = [];

    for (const grupo of grupos) {
      const chave = normalizaNome(grupo.nome);
      let paciente = porNome.get(chave);

      if (!paciente) {
        paciente = await base44.entities.Paciente.create({
          nome: grupo.nome,
          valor_sessao: grupo.itens.reduce((maior, a) => Math.max(maior, Number(a.valor) || 0), 0),
          frequencia: "Avulsa",
          ativo: true,
          observacoes: "Cadastro criado a partir das primeiras consultas.",
        });
        porNome.set(chave, paciente);
        criados += 1;
      }

      grupo.itens.forEach((a) =>
        vinculos.push({ id: a.id, paciente_id: paciente.id, paciente_nome: paciente.nome })
      );
    }

    if (vinculos.length) await base44.entities.Atendimento.bulkUpdate(vinculos);

    return { criados, vinculados: vinculos.length };
  });