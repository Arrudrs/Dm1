# Piloto Automático DM1 (v4.0)

Aplicativo **100% determinístico** (zero IA nos cálculos de insulina), gratuito e *offline-first* para pessoas com **Diabetes Mellitus Tipo 1 (DM1)** que utilizam **canetas de 1 U** e esquema basal em 2 doses diárias.

## Principais Recursos (v4.0)
- **Motor Clínico Determinístico (Caneta 1 U):** Bolus de alimentação + correção, correção negativa reversa, curva IOB cúbica de Walsh vs. Linear, trava de hipoglicemia (`< 70 mg/dL` com Regra dos 15), trava Anti-Hipo 4h e Modo Resgate (`⚡ Só Correção 0g`).
- **4 Períodos + Relógio Automático + Lanches:** `Café`, `Almoço`, `Jantar` e `🌙 Madrugada` detectados automaticamente pela hora do aparelho, com subcategoria `🍽 Refeição` / `🍪 Lanche`.
- **Basal & Saldo de Canetas:** Controle de 2 doses diárias de basal e acompanhamento de unidades restantes nas canetas rápida e basal.
- **Histórico, Resumo Semanal & Exames Laboratoriais:** Diário completo, gráficos de evolução, registro de exames (HbA1c, jejum, etc.), relatório médico imprimível em PDF, backup JSON v4 e exportação/importação CSV.
- **Nuvem Supabase (Opcional) & Clube DM1:** Login/cadastro opcional com sincronização via RLS (`dm1_profiles`) e área **Clube DM1** gerenciada pelo **Painel Exclusivo do Criador** (`pablo.dyego1@gmail.com`).
- **Multiplataforma:** Web, **PWA instalável offline** (`manifest.webmanifest` + `sw.js` + `pwa.js`) e **APK nativo Android** (`Piloto_Automatico_DM1.apk`).

## Testes Automatizados
Execute a bateria de 5 suítes (Clínico, Fluxos DM1 4.0, Segurança/Supabase, PWA/Offline/Responsivo e Binário APK):

```bash
python3 tests/run_test_suite.py
```

> **Aviso Clínico:** Ferramenta educativa e de apoio organizacional baseada exclusivamente nos parâmetros prescritos pelo seu endocrinologista. Não substitui acompanhamento médico.
