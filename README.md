<p align="center">
  <img src="https://raw.githubusercontent.com/Arrudrs/Dm1/main/dm1/logobranca.png" alt="Logomarca Piloto Automático DM1" width="220" />
</p>

# Piloto Automático DM1 — Calculadora Determinística & Dashboard (Caneta 1 U)

Protótipo web 100% determinístico (zero dependência de IA no motor de cálculo) voltado ao acompanhamento de **Diabetes Tipo 1** com caneta de insulina rápida graduada em **unidades inteiras de 1 U** (sem `0,5 U`) e controle personalizado de **Insulina Basal em 2 doses diárias**.

## Como executar no seu PC

1. Basta abrir o arquivo `index.html` (ou `piloto_automatico_dm1.html`) diretamente em qualquer navegador (Chrome, Edge, Brave, Firefox, Safari), ou
2. Abrir esta pasta no **Antigravity** do seu PC e iniciar um servidor local:
   ```bash
   npx serve .
   # ou
   python3 -m http.server 8080
   ```

## Regras Determinísticas Implementadas e Auditadas (15/15 Testes)

- **Parâmetros Padrão por Refeição (100% personalizáveis na interface com botões `- / +`)**:
  - **Café da manhã**: `RCI 1 U : 11 g`, `FS 30 mg/dL por U`, `Alvo 90 mg/dL`
  - **Almoço**: `RCI 1 U : 12 g` (alternável com referência histórica `1 U : 14 g`), `FS 50 mg/dL por U`, `Alvo 90 mg/dL`
  - **Jantar**: `RCI 1 U : 16 g`, `FS 50 mg/dL por U`, `Alvo 90 mg/dL`
- **Esquema de Insulina Basal Personalizado**:
  - **1ª Dose Basal (Manhã)**: padrão `15 U` às `10:00` (ativável/desativável, ajuste `-1 / +1 U` e horário editável)
  - **2ª Dose Basal (Noite)**: padrão `15 U` às `22:00` (ativável/desativável, ajuste `-1 / +1 U` e horário editável)
- **Fórmulas e Travas de Segurança**:
  - `Bolus Alimentar = Carboidratos / RCI`
  - `Correção Bruta = Glicemia >= 70 ? max(0, (Glicemia_Efetiva - Alvo) / FS) : 0` (em hipoglicemia `< 70 mg/dL`, a correção é travada em `0,00 U` com alerta e cronômetro da Regra dos 15 min; setas de subida nunca geram correção quando `Glicemia < max(90, Alvo)`)
  - `IOB (Insulina Ativa) = Ultima_Dose * max(0, 1 - (Horas_Decorridas / 4))` (janela linear de 4 horas)
  - `Correção Líquida = max(0, Correção_Bruta - IOB)`
  - `Total Exato = (Bolus_Alimentar + Correção_Liquida) * Fator_Contexto`
- **Arredondamento para Caneta de 1 U Inteira**:
  - `Glicemia >= max(90, Alvo)` sem seta de queda: sugestão principal pelo **Teto (`CEILING`)**, exibindo lado a lado a opção conservadora pelo **Piso (`FLOOR`)**.
  - `Glicemia < max(90, Alvo)` ou seta em queda: arredonda obrigatoriamente para baixo (**Piso / `FLOOR`**) para proteção contra queda adicional.
- **Compensador de Carboidratos para Caneta de 1 U**:
  - Calcula quantos gramas de carboidrato adicionar ou reduzir no prato para fechar a unidade inteira escolhida com zero erro de arredondamento.
