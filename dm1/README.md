<p align="center">
  <img src="./logobranca.png" alt="Logomarca Piloto Automático DM1" width="220" />
</p>

# 🩸 Piloto Automático DM1

**Abrir o app:** [https://arrudrs.github.io/Dm1/](https://arrudrs.github.io/Dm1/dm1/)

Calculadora **determinística** (sem IA nos cálculos) para Diabetes Tipo 1 com **caneta de 1 U** (só unidades inteiras).

## O que ele faz
- **1. Calcular Dose** — comida + correção da glicemia − insulina ativa → dose arredondada para a caneta de 1 U, com travas de segurança contra hipoglicemia.
- **2. Minha Basal** — controle das 2 doses diárias (10:00 e 22:00), validade e saldo da caneta, rodízio de locais de aplicação.
- **3. Dashboard & Histórico** — Tempo no Alvo (70–180), média, HbA1c estimada, variabilidade, gráfico da glicemia, avaliador de RCI/FS por refeição, diário editável e exportação (CSV/JSON).

## Instalar no celular
- **Android (Chrome):** abra o link → **⋮ → Instalar app / Adicionar à tela inicial**.
- **iPhone (Safari):** abra o link → **Compartilhar → Adicionar à Tela de Início**.

Depois da primeira abertura, o app funciona **sem internet**.

## Privacidade
Nenhum dado sai do aparelho. Glicemias, doses e diário ficam salvos só no navegador (`localStorage`). Faça backup pelo botão **Exportar (JSON)**.

## Arquivos
| Arquivo | Função |
|---|---|
| `index.html` | O app completo |
| `tailwind.min.js` | Estilos (hospedado aqui para funcionar offline) |
| `manifest.webmanifest` + `icon-*.png` | Instalação na tela inicial |
| `sw.js` | Funcionamento offline |

## Backup e troca de celular
- **💾 Fazer Backup** (aba Dashboard) salva tudo num arquivo `.json`. Guarde no Drive ou e-mail.
- **📂 Restaurar Backup** recupera tudo num aparelho novo (também aparece na tela de boas-vindas).
- O app avisa se ficar mais de 2 semanas sem backup.

## Relatório para consulta
**🖨 Relatório PDF** gera um resumo dos últimos 30 dias (indicadores, gráfico, parâmetros e diário). Para PDF, escolha "Salvar como PDF" na janela de impressão.

## Atualizar o app
Envie o novo `index.html` em **Add file → Upload files**. Quem já usa o app vê o aviso **"Nova versão disponível → Atualizar agora"** sozinho, sem precisar mexer no `sw.js`.

> ⚠️ **Aviso:** ferramenta de apoio pessoal. Os parâmetros (RCI, FS, alvo, basal) devem ser definidos com sua equipe médica. Não substitui orientação profissional.
