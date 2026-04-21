# GitHub Setup

To push this repository to GitHub, run:

```bash
cd /Users/mazhu/.qclaw/workspace/schemagen

# If you haven't authenticated with GitHub:
gh auth login

# Create the repository:
gh repo create deepdadou/schemagen --public --source=. --push
```

Or manually:

```bash
cd /Users/mazhu/.qclaw/workspace/schemagen
git remote add origin https://github.com/deepdadou/schemagen.git
git push -u origin main
```

## npm Publish

To publish to npm:

```bash
npm login
npm publish --access public
```
