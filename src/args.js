export function parseArgs(argv) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--yes" || a === "-y") flags.yes = true;
    else if (a === "--model") flags.model = argv[++i];
    else if (a === "-h" || a === "--help") flags.help = true;
    else pos.push(a);
  }
  return { flags, pos };
}
