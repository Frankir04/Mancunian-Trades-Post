# GitHub Actions Secrets Configuration

This document explains the required secrets for the CI/CD pipeline and how to resolve the "Context access might be invalid" warnings.

## Required Secrets

Configure these secrets in **Repository Settings > Secrets and variables > Actions**:

### Optional Secrets

#### `CODECOV_TOKEN`
- **Purpose**: Upload test coverage reports to Codecov
- **Required**: No (workflow continues without it)
- **How to get**: Create a project at [codecov.io](https://codecov.io) and copy the token
- **Workflow impact**: Coverage reports won't be uploaded if missing

### Deployment Secrets (Required for production deployment)

#### `VERCEL_TOKEN`
- **Purpose**: Authenticate with Vercel CLI for deployments
- **Required**: Yes (for deployment to work)
- **How to get**: Generate at [Vercel Account Settings > Tokens](https://vercel.com/account/tokens)

#### `VERCEL_ORG_ID`
- **Purpose**: Specify which Vercel organization to deploy to
- **Required**: Yes (for deployment to work)
- **How to get**: Run `vercel link` locally or find in Vercel project settings

#### `VERCEL_PROJECT_ID`
- **Purpose**: Specify which Vercel project to deploy to
- **Required**: Yes (for deployment to work)
- **How to get**: Run `vercel link` locally or find in Vercel project settings

## About the Warnings

The "Context access might be invalid" warnings in `.github/workflows/ci.yml` are **expected and normal** until these secrets are configured. They indicate:

1. ✅ **The workflow syntax is correct**
2. ✅ **The workflow will run successfully**
3. ⚠️ **Some features require secret configuration**

### Current Behavior

- **Without secrets**: Build and test jobs run successfully, deployment is skipped
- **With secrets**: Full CI/CD pipeline including deployment to Vercel

## Quick Setup

1. **For Codecov (Optional)**:
   ```bash
   # Visit https://codecov.io and create a project
   # Copy the token and add as CODECOV_TOKEN secret
   ```

2. **For Vercel Deployment (Required for production)**:
   ```bash
   # Install Vercel CLI
   npm i -g vercel@latest
   
   # Login and link project
   vercel login
   vercel link
   
   # Get your org and project IDs
   cat .vercel/project.json
   ```

3. **Add secrets to GitHub**:
   - Go to your repository on GitHub
   - Navigate to Settings > Secrets and variables > Actions
   - Click "New repository secret"
   - Add each secret with its corresponding value

After configuration, the warnings will disappear and full deployment functionality will be enabled.