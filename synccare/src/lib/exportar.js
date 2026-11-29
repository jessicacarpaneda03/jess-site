import { jsPDF } from "jspdf";
import { brl, dataBR } from "@/lib/format";

const baixar = (blob, nome) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
};

const corta = (texto, limite) => {
  const valor = String(texto ?? "").trim() || "—";
  return valor.length > limite ? `${valor.slice(0, limite - 1)}…` : valor;
};

const escapar = (texto) =>
  String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const totalDe = (consultas) =>
  consultas.reduce((total, consulta) => total + (Number(consulta.valor) || 0), 0);

export function exportarConsultasPdf(consultas, { periodo = "", arquivo = "consultas-realizadas" } = {}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const larguraPagina = doc.internal.pageSize.getWidth();
  const alturaPagina = doc.internal.pageSize.getHeight();
  const margem = 40;
  const total = totalDe(consultas);
  const colunas = [
    { titulo: "DATA", x: margem, align: "left" },
    { titulo: "PACIENTE", x: margem + 62, align: "left" },
    { titulo: "MOTIVO", x: margem + 234, align: "left" },
    { titulo: "VALOR", x: larguraPagina - margem, align: "right" },
  ];
  let y = 52;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("Relatório de consultas realizadas", margem, y);

  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(110);
  doc.text(
    `${periodo ? `Período: ${periodo} · ` : ""}${consultas.length} consultas · Total ${brl(total)}`,
    margem,
    y
  );
  doc.text(
    new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date()),
    larguraPagina - margem,
    y,
    { align: "right" }
  );
  doc.setTextColor(20);

  y += 22;

  const cabecalhoTabela = () => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    colunas.forEach((coluna) => doc.text(coluna.titulo, coluna.x, y, { align: coluna.align }));
    doc.setDrawColor(205);
    doc.line(margem, y + 6, larguraPagina - margem, y + 6);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
  };

  cabecalhoTabela();

  consultas.forEach((consulta, indice) => {
    if (y > alturaPagina - 60) {
      doc.addPage();
      y = 56;
      cabecalhoTabela();
    }
    if (indice % 2 === 1) {
      doc.setFillColor(247, 245, 241);
      doc.rect(margem, y - 11, larguraPagina - margem * 2, 18, "F");
    }
    doc.text(dataBR(consulta.data_hora), colunas[0].x, y);
    doc.text(corta(consulta.paciente_nome, 32), colunas[1].x, y);
    doc.text(corta(consulta.tipo_consulta || consulta.observacoes, 34), colunas[2].x, y);
    doc.text(brl(consulta.valor), colunas[3].x, y, { align: "right" });
    y += 18;
  });

  doc.setDrawColor(205);
  doc.line(margem, y - 12, larguraPagina - margem, y - 12);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("TOTAL", margem, y + 4);
  doc.text(brl(total), colunas[3].x, y + 4, { align: "right" });

  doc.save(`${arquivo}.pdf`);
}

export function exportarConsultasExcel(consultas, { periodo = "", arquivo = "consultas-realizadas" } = {}) {
  const total = totalDe(consultas);
  const linhas = consultas
    .map(
      (consulta) => `<tr>
      <td>${dataBR(consulta.data_hora)}</td>
      <td>${escapar(consulta.paciente_nome)}</td>
      <td>${escapar(consulta.tipo_consulta)}</td>
      <td>${escapar(consulta.modalidade)}</td>
      <td style="mso-number-format:'0\\.00'">${(Number(consulta.valor) || 0).toFixed(2)}</td>
      <td>${consulta.pago ? "Pago" : "Em aberto"}</td>
      <td>${consulta.nota_emitida ? consulta.nota_numero ? `NF ${consulta.nota_numero}` : "Emitida" : "Sem nota"}</td>
    </tr>`
    )
    .join("");

  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" /></head><body>
    <table border="1">
      <tr><th colspan="7">Relatório de consultas realizadas${periodo ? ` · ${periodo}` : ""}</th></tr>
      <tr>
        <th>Data</th><th>Paciente</th><th>Motivo</th><th>Modalidade</th>
        <th>Valor (R$)</th><th>Pagamento</th><th>Nota fiscal</th>
      </tr>
      ${linhas}
      <tr>
        <td colspan="4"><b>Total</b></td>
        <td style="mso-number-format:'0\\.00'"><b>${total.toFixed(2)}</b></td>
        <td colspan="2">${consultas.length} consultas</td>
      </tr>
    </table>
  </body></html>`;

  baixar(
    new Blob(["\ufeff", html], { type: "application/vnd.ms-excel;charset=utf-8" }),
    `${arquivo}.xls`
  );
}

export function exportarDocumentoPdf({ titulo, subtitulo = "", texto, arquivo = "documento" }) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margem = 48;
  const largura = doc.internal.pageSize.getWidth() - margem * 2;
  const altura = doc.internal.pageSize.getHeight();
  let y = 64;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(titulo || "Documento", margem, y);
  y += 20;

  if (subtitulo) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(110);
    doc.text(subtitulo, margem, y);
    doc.setTextColor(20);
    y += 16;
  }

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.splitTextToSize(texto || "", largura).forEach((linha) => {
    if (y > altura - 56) {
      doc.addPage();
      y = 64;
    }
    doc.text(linha, margem, y);
    y += 15;
  });

  doc.save(`${arquivo}.pdf`);
}