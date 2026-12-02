# git-ia-helper

CLI chica (`gia`) que usa la API de OpenAI (Chat Completions) para ayudar con git. Es un **proyecto de práctica** para mi portfolio, no una herramienta pulida.

## Qué hace

- `gia commit [--yes]`: genera un mensaje de commit (Conventional Commits) a partir del diff staged, o del working tree si no hay nada staged. Con `--yes` hace el commit.
- `gia changelog [rango]`: arma un changelog en Markdown desde los commits (por defecto desde el último tag, o todo el historial).
- `gia review`: revisa el diff actual y lista posibles bugs, riesgos y mejoras.
- `gia pr [base]`: escribe la descripción de un PR comparando `base...HEAD` (por defecto `main`).

Los diffs largos se recortan a ~24.000 caracteres antes de enviarse.

## Cómo correrlo

Requisitos: Node 18+ y una `OPENAI_API_KEY` propia. Sin dependencias, no hace falta `npm install`.

```bash
export OPENAI_API_KEY=sk-...
git add -A
node src/cli.js commit        # o: npm link y después `gia commit`
node src/cli.js changelog v1.0.0..HEAD
```

Variables opcionales: `GIA_MODEL` o `--model` (por defecto `gpt-4o-mini`) y `OPENAI_BASE_URL` (por defecto `https://api.openai.com/v1`).

## Tests

```bash
npm test
```

Los tests no llaman a OpenAI: levantan un servidor HTTP local que imita la API y comprueban que `commit --yes` envía el diff y crea el commit.

## Qué no está probado

No lo probé contra la API real de OpenAI porque no tengo una clave cargada en este entorno. Solo contra el servidor simulado. La calidad de los mensajes depende del modelo y de los prompts (`src/prompts.js`), que no ajusté.
