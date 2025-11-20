# Contributing to DKG Reputation & Staking Platform

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors, regardless of experience level, background, or identity.

### Expected Behavior

- Be respectful and constructive in all interactions
- Welcome newcomers and help them get started
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Trolling, insulting, or derogatory remarks
- Personal or political attacks
- Publishing others' private information

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- Node.js v18 or higher
- npm v9 or higher
- Python 3.10 or higher
- Redis server
- Git

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/dkg-reputation-system.git
cd dkg-reputation-system
```

3. Add the upstream repository:

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/dkg-reputation-system.git
```

### Environment Setup

1. **Check your environment:**
```bash
bash check-env.sh
```

2. **Install dependencies:**
```bash
# Root dependencies
npm install

# Contracts
cd contracts && npm install && cd ..

# Backend API
cd backend/api && npm install && cd ../..

# Frontend
cd frontend && npm install && cd ..

# Python dependencies
cd backend/reputation-engine
pip3 install -r requirements.txt
cd ../..
```

3. **Set up environment variables:**
```bash
cp .env.example .env
cp contracts/.env.example contracts/.env
cp frontend/.env.example frontend/.env

# Edit these files with your configuration
```

4. **Validate setup:**
```bash
bash validate-project.sh
```

## Development Workflow

### Branch Strategy

We use a simplified Git Flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates
- `refactor/*` - Code refactoring
- `test/*` - Test additions or improvements

### Creating a Feature Branch

```bash
# Update your local main
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. **Write code** following our [coding standards](#coding-standards)
2. **Add tests** for new functionality
3. **Run tests** to ensure nothing breaks
4. **Update documentation** if needed

### Running Tests

```bash
# Smart contracts
cd contracts
npx hardhat test

# Backend API
cd backend/api
npm test

# Frontend
cd frontend
npm test

# Full project validation
bash validate-project.sh
```

### Keeping Your Branch Updated

```bash
# Fetch upstream changes
git fetch upstream

# Rebase on main
git rebase upstream/main

# If conflicts occur, resolve them and continue
git rebase --continue
```

## Coding Standards

### TypeScript/JavaScript

- **Style Guide**: Follow the existing code style
- **Linting**: Use ESLint (run `npm run lint`)
- **Formatting**: Use Prettier for consistent formatting
- **TypeScript**: Use strict type checking, avoid `any` when possible

**Example:**
```typescript
// Good
interface UserData {
  address: string;
  score: number;
}

async function getReputation(address: string): Promise<UserData> {
  // Implementation
}

// Bad
async function getReputation(address: any): Promise<any> {
  // Implementation
}
```

### Solidity

- **Version**: Use Solidity ^0.8.20
- **Style**: Follow the [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- **Security**: Follow security best practices
- **Comments**: Use NatSpec format

**Example:**
```solidity
/**
 * @notice Stakes tokens for the caller
 * @param amount The amount of tokens to stake
 * @return success Whether the staking was successful
 */
function stake(uint256 amount) external returns (bool success) {
    require(amount > 0, "Amount must be greater than 0");
    // Implementation
}
```

### Python

- **Style**: Follow PEP 8
- **Formatting**: Use Black for formatting
- **Type Hints**: Use type hints where applicable

**Example:**
```python
def calculate_pagerank(
    graph: nx.DiGraph,
    max_iterations: int = 100
) -> Dict[str, float]:
    """
    Calculate PageRank scores for the graph.

    Args:
        graph: NetworkX directed graph
        max_iterations: Maximum iterations for convergence

    Returns:
        Dictionary mapping node IDs to PageRank scores
    """
    # Implementation
```

### File Organization

- **Components**: One component per file
- **Services**: Group related functionality
- **Utils**: Keep utilities focused and reusable
- **Tests**: Mirror source structure in test files

### Naming Conventions

- **Variables/Functions**: camelCase (TypeScript/JS)
- **Classes**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Files**: kebab-case for React components, camelCase for utilities
- **Solidity**: Follow Solidity naming conventions

## Testing Guidelines

### Test Coverage

Aim for high test coverage:
- **Contracts**: 100% of public functions
- **Backend**: >80% coverage
- **Frontend**: Critical user paths

### Writing Tests

```typescript
// Example: backend/api/src/services/__tests__/reputation.test.ts
describe('ReputationService', () => {
  describe('calculateReputation', () => {
    it('should calculate correct reputation score', async () => {
      const service = new ReputationService();
      const result = await service.calculateReputation('0x123...');

      expect(result.score).toBeGreaterThan(0);
      expect(result.tier).toBeDefined();
    });

    it('should handle invalid address', async () => {
      const service = new ReputationService();
      await expect(service.calculateReputation('invalid'))
        .rejects
        .toThrow('Invalid address');
    });
  });
});
```

### Running Specific Tests

```bash
# Run specific test file
npx hardhat test test/ReputationStaking.test.ts

# Run tests matching pattern
npm test -- --grep "ReputationService"
```

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, semicolons, etc.)
- `refactor`: Code restructuring without changing behavior
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes
- `build`: Build system changes

### Examples

```bash
# Feature
git commit -m "feat(dkg): add bulk asset publishing endpoint

Implement batch publishing of Knowledge Assets to improve
performance when publishing multiple reputation scores.

Closes #123"

# Bug fix
git commit -m "fix(staking): resolve tier calculation bug

The tier calculation was using incorrect thresholds.
Updated to match contract specifications.

Fixes #456"

# Documentation
git commit -m "docs(readme): update installation instructions

Add missing step for Redis installation on macOS."
```

### Good Commit Practices

- **Atomic commits**: Each commit should represent one logical change
- **Clear subject**: Summarize what changed in 50 characters or less
- **Detailed body**: Explain why the change was made
- **Reference issues**: Link to related issues or PRs

## Pull Request Process

### Before Submitting

1. ✅ All tests pass
2. ✅ Code follows style guidelines
3. ✅ Documentation is updated
4. ✅ Commit messages follow conventions
5. ✅ Branch is up-to-date with main

### Submission Checklist

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests added/updated
- [ ] All tests passing
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
```

### PR Title Format

Use the same format as commit messages:

```
feat(dkg): add bulk asset publishing
fix(staking): resolve tier calculation bug
docs(contributing): add testing guidelines
```

### Review Process

1. **Automated Checks**: CI/CD runs automatically
2. **Code Review**: At least one maintainer review required
3. **Feedback**: Address review comments
4. **Approval**: PR approved by maintainers
5. **Merge**: Squash and merge to main

### After Merge

1. Delete your feature branch
2. Update your local main
3. Celebrate your contribution!

## Issue Reporting

### Before Creating an Issue

1. **Search existing issues** to avoid duplicates
2. **Check documentation** for solutions
3. **Verify** you're using the latest version

### Bug Reports

Use the bug report template:

```markdown
**Describe the bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen

**Screenshots**
If applicable, add screenshots

**Environment:**
- OS: [e.g., macOS 13.0]
- Node version: [e.g., 18.0.0]
- Network: [e.g., Base Sepolia]

**Additional context**
Any other relevant information
```

### Feature Requests

Use the feature request template:

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
Clear description of what you want

**Describe alternatives you've considered**
Alternative solutions or features

**Additional context**
Any other relevant information
```

## Development Tips

### Useful Commands

```bash
# Lint all code
npm run lint

# Format code
npm run format

# Run all tests
npm test

# Start development server
npm run dev

# Build for production
npm run build

# View logs
tail -f backend.log
tail -f frontend.log
```

### Debugging

- Use `console.log` sparingly; prefer proper debugging tools
- Backend: Use Node.js debugger or VS Code debugging
- Frontend: Use React DevTools
- Contracts: Use Hardhat console.log

### Common Issues

**Port already in use:**
```bash
# Find process using port
lsof -ti:8000 | xargs kill -9
```

**Redis connection error:**
```bash
# Start Redis
redis-server
```

**Contract compilation error:**
```bash
# Clean and recompile
npx hardhat clean
npx hardhat compile
```

## Questions?

- **General questions**: Open a discussion on GitHub
- **Bug reports**: Create an issue
- **Security issues**: See [SECURITY.md](SECURITY.md)
- **Feature ideas**: Create a feature request issue

## Recognition

Contributors are recognized in several ways:
- Listed in [CONTRIBUTORS.md](CONTRIBUTORS.md)
- Mentioned in release notes
- GitHub contribution graph

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing to the DKG Reputation & Staking Platform!**

We appreciate your time and effort in making this project better.
