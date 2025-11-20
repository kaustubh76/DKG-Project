# GitHub Repository Setup Guide

## Quick Setup

### 1. Create GitHub Repository

Go to [GitHub](https://github.com/new) and create a new repository:
- **Name**: `dkg-reputation-system` (or your preferred name)
- **Description**: OriginTrail DKG-based Reputation & Staking Platform
- **Visibility**: Public (for hackathon submission)
- **Don't initialize** with README, .gitignore, or license (we already have these)

### 2. Add Remote and Push

```bash
# Navigate to project directory
cd "/Users/apple/Desktop/DKG Project"

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/dkg-reputation-system.git

# Verify remote
git remote -v

# Push to GitHub
git push -u origin main
```

### 3. Verify Upload

Visit your repository URL:
```
https://github.com/YOUR_USERNAME/dkg-reputation-system
```

You should see all 215 files uploaded.

## Repository Configuration

### Enable GitHub Features

1. **GitHub Pages** (Optional - for documentation)
   - Settings → Pages
   - Source: Deploy from branch `main`
   - Folder: `/docs` or `/ (root)`

2. **Issues & Discussions**
   - Settings → Features
   - Enable Issues for bug tracking
   - Enable Discussions for community

3. **Topics** (For discoverability)
   Add these topics to your repository:
   - `origintrail`
   - `dkg`
   - `knowledge-graph`
   - `blockchain`
   - `reputation-system`
   - `web3`
   - `hackathon`
   - `decentralized`
   - `neuro`
   - `trac`

### Branch Protection (Optional)

For production:
```bash
# Create develop branch
git checkout -b develop
git push -u origin develop

# Set main as protected in GitHub Settings → Branches
```

## Collaborative Workflow

### For Team Members

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/dkg-reputation-system.git
cd dkg-reputation-system

# Install dependencies
npm install
cd contracts && npm install && cd ..
cd backend/api && npm install && cd ../..
cd frontend && npm install && cd ..

# Set up environment
cp .env.example .env
cp contracts/.env.example contracts/.env
cp frontend/.env.example frontend/.env

# Edit .env files with your credentials
```

### Making Changes

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes
# ... edit files ...

# Commit changes
git add .
git commit -m "feat: add your feature description

Detailed explanation of what changed and why.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"

# Push to GitHub
git push -u origin feature/your-feature-name

# Create Pull Request on GitHub
```

## Commit Message Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes

**Examples:**
```bash
git commit -m "feat(dkg): add bulk publish endpoint"
git commit -m "fix(staking): resolve tier calculation bug"
git commit -m "docs(readme): update installation instructions"
git commit -m "perf(reputation): optimize PageRank calculation"
```

## Release Tags

### Create a Release

```bash
# Tag the current commit
git tag -a v1.0.0 -m "Release v1.0.0: Initial hackathon submission

Features:
- OriginTrail DKG integration
- Multi-token staking system
- Advanced reputation scoring
- x402 payment protocol
- ZK-proof generation
"

# Push tag to GitHub
git push origin v1.0.0
```

### GitHub Release

1. Go to Releases → Create new release
2. Choose tag: `v1.0.0`
3. Release title: `v1.0.0 - Initial Release`
4. Description: Copy from tag message + add screenshots
5. Attach binaries if needed
6. Click "Publish release"

## For Hackathon Submission

### Repository Checklist

- [ ] README.md with clear project description
- [ ] LICENSE file (MIT recommended)
- [ ] .gitignore properly configured
- [ ] All dependencies in package.json
- [ ] Environment variables documented in .env.example
- [ ] Setup instructions in documentation
- [ ] Demo scripts included
- [ ] Test suite available
- [ ] Smart contract addresses documented
- [ ] Architecture diagrams included

### Submission Information

**Repository URL Format:**
```
https://github.com/YOUR_USERNAME/dkg-reputation-system
```

**Demo Links:**
- Live Demo: (if deployed)
- Video Demo: (YouTube/Loom link)
- Documentation: `https://github.com/YOUR_USERNAME/dkg-reputation-system#readme`

## Troubleshooting

### Authentication Issues

If you get authentication errors:

```bash
# Use Personal Access Token (recommended)
# GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
# Generate new token with 'repo' scope
# Use token as password when pushing

# Or set up SSH keys
ssh-keygen -t ed25519 -C "your_email@example.com"
# Add ~/.ssh/id_ed25519.pub to GitHub → Settings → SSH Keys
git remote set-url origin git@github.com:YOUR_USERNAME/dkg-reputation-system.git
```

### Large Files

If you have files > 100MB:

```bash
# Install Git LFS
brew install git-lfs
git lfs install

# Track large files
git lfs track "*.bin"
git lfs track "node_modules/**"

# Commit .gitattributes
git add .gitattributes
git commit -m "chore: configure Git LFS"
```

### Removing Sensitive Data

If you accidentally committed secrets:

```bash
# DON'T push yet!

# Remove from last commit
git reset HEAD~1
# Edit files to remove secrets
git add .
git commit -m "feat: your feature (without secrets)"

# If already pushed (DANGER - rewrites history)
# Contact GitHub support or use BFG Repo-Cleaner
```

## Best Practices

1. **Never commit**:
   - `.env` files (use `.env.example` instead)
   - Private keys
   - API secrets
   - `node_modules/` (use `.gitignore`)
   - Build artifacts (`dist/`, `build/`)

2. **Always commit**:
   - Source code
   - Documentation
   - Tests
   - Configuration templates
   - Setup scripts

3. **Write good commit messages**:
   - Present tense ("add feature" not "added feature")
   - Descriptive but concise
   - Reference issues if applicable
   - Explain WHY, not just WHAT

4. **Pull before push**:
   ```bash
   git pull origin main
   git push origin main
   ```

5. **Review before committing**:
   ```bash
   git status
   git diff
   git add -p  # Interactive staging
   ```

## Resources

- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git LFS](https://git-lfs.github.com/)
- [GitHub Actions](https://docs.github.com/en/actions)

---

**Next Steps**: Follow the quick setup section above to push your project to GitHub!
