<p align="center">
  <img src="logo.png" alt="Piloto Automático DM1" width="96" />
</p>

<h1 align="center">Piloto Automático DM1 (v4.0)</h1>

<p align="center">
  <strong>Sistema 100% determinístico para Diabetes Tipo 1 (Caneta 1 U)</strong><br />
  Calculadora clínica auditável, controle de basal e saldo de canetas, exames laboratoriais, diário offline e sincronização em nuvem.
</p>

<p align="center">
  <a href="https://arrudrs.github.io/Dm1/dm1 "><strong>🌐 Acessar o Site Oficial (PWA)</strong></a>
</p>

---

## Sobre o Projeto

O **Piloto Automático DM1** é uma aplicação web gratuita, *offline-first* e **100% determinística** (zero uso de IA no cálculo de doses) criada para apoiar pessoas com **Diabetes Mellitus Tipo 1 (DM1)** que utilizam **canetas de insulina rápida de 1 U** (sem incremento de 0,5 U) e esquema basal em duas doses diárias.

Toda a lógica clínica roda localmente no navegador com explicações passo a passo em português claro, funcionando tanto para pacientes recém-diagnosticados quanto para usuários experientes.

---

## Principais Recursos (v4.0)

- **Calculadora Determinística (Caneta 1 U):**
  - **4 Períodos + Detecção Automática pela Hora:** `Café` (`06:00–11:29`), `Almoço` (`11:30–17:59`), `Jantar` (`18:00–23:59`) e `🌙 Madrugada` (`00:00–05:59`), com ajuste manual opcional.
  - **Subcategorias:** `🍽 Refeição` e `🍪 Lanche` (`Lanche da manhã`, `Lanche da tarde`, `Ceia / Lanche`, `Lanche da madrugada`).
  - **Modo Resgate (`⚡ Só Correção`):** correção rápida sem carboidratos (`0 g`) com trava anti-empilhamento.
  - **Compensador de Carboidratos & Divisão em 2 Tempos:** ajusta gramas no prato para fechar unidade inteira na caneta e divide bolus em refeições gordurosas.
- **Basal & Saldo de Canetas:** controle das 2 doses diárias de insulina basal e acompanhamento automático de unidades restantes nas canetas rápida e basal, com alertas de saldo baixo e histórico por caneta.
- **Histórico, Resumo Semanal & Exames Laboratoriais:**
  - Diário com filtros, lançamento retroativo, rascunho automático e cronômetro de **2h pós-refeição**.
  - Registro e comparação evolutiva de exames laboratoriais (`Média/eAG`, `HbA1c`, `%CV`).
  - Exportação de **Relatório Médico (PDF / Texto)**, **CSV** (com importação e prévia) e **Backup JSON v4**.
- **Nuvem Opcional (Supabase) & Clube DM1:**
  - Login e sincronização incremental entre dispositivos (`dm1_profiles` + `dm1_sync_entries` com revisão de conflitos e Row Level Security).
  - **Clube DM1:** vitrine de insumos e recomendações para DM1.
- **PWA Instalável & Offline:** funciona sem internet após o primeiro acesso (`sw.js` + `manifest.webmanifest`) no computador e no celular.

---

## Regras Clínicas e Travas de Segurança Determinísticas

> **Novos usuários iniciam com parâmetros em branco** no primeiro acesso para preencherem exclusivamente os valores prescritos pelo seu médico (RCI, FS e Alvo por período).

1. **Bolus Alimentar:** `Carboidratos / RCI`
2. **Correção (com correção negativa reversa):**
   - Se `Glicemia >= 70 mg/dL` e acima do Alvo: `(Glicemia_Efetiva - Alvo) / FS`
   - Se `70 <= Glicemia < Alvo` e houver carboidratos (`CHO > 0`): crédito negativo deduzido do bolus alimentar para evitar hipoglicemia pós-prandial.
3. **Trava de Hipoglicemia (`< 70 mg/dL`):** bloqueia a sugestão em **`0 U`** mesmo havendo carboidratos preenchidos, aciona o alerta da **Regra dos 15** (15 g de carboidrato rápido) e inicia o cronômetro de **15 minutos**.
4. **Insulina Ativa (IOB):** calcula automaticamente o resíduo das aplicações recentes usando a **Curva S Cúbica de Walsh** (padrão) ou modelo **Linear**, com duração configurável (3h, 4h ou 5h).
5. **Trava Anti-Hipo 4h (Caneta 1 U):** ao arredondar para o Teto (`Math.ceil`), se a glicemia projetada cair abaixo de `75 mg/dL`, o sistema recua automaticamente para o Piso seguro (`Math.floor`).

---

## Como Executar Localmente no PC

1. Acesse diretamente online em **[https://arrudrs.github.io/Dm1/](https://arrudrs.github.io/Dm1/)**, **ou**
2. Sirva a pasta do projeto com um servidor HTTP local:

```bash
npx serve .
# ou
python3 -m http.server 8080
```

---

## Qualidade e Testes Automatizados

- **Bateria Profunda Clínica + UX (`tests/run_deep_ux_suite.py`):** **27 / 27 PASS** (motor clínico, bordas de segurança, responsividade `320px/360px/768px/1280px`, alvos de toque `>= 44px`, animações, `Dm1Sync`, Supabase RLS e PWA offline).
- **Bateria Completa de Release (`tests/run_test_suite.py`):** **34 / 34 PASS**.

```bash
python3 tests/run_deep_ux_suite.py
```

---

## Aviso Clínico

O **Piloto Automático DM1** é uma ferramenta educativa e de apoio organizacional baseada exclusivamente nos parâmetros definidos pelo profissional de saúde do paciente. **Não substitui consulta médica, prescrição profissional ou dispositivos médicos certificados.**
