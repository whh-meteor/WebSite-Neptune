const fs = require("node:fs");
const path = require("node:path");
if (fs.existsSync(".git/hooks")) {
  const hook = path.resolve(".git/hooks/pre-commit");
  if (!fs.existsSync(hook)) {
    fs.writeFileSync(hook, "#!/bin/sh\nexec sh scripts/hero-hook.sh\n", {flag:"wx",mode:0o755});
  }
}
