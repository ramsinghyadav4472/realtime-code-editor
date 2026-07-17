# docker-realtime-code-editor

docker-realtime-code-editor is a realtime collaborative code editor example. It includes a Node.js backend and a Vite + React frontend, packaged with Docker and deployable to AWS ECS via ECR.

## Overview

This project demonstrates:

- A Node.js backend (Express) that serves APIs and realtime collaboration (websockets).
- A Vite + React frontend that connects to the backend for live code editing.
- Dockerized dev and production images, and instructions to push images to AWS ECR and deploy on ECS.

Repository layout

- [backend](backend/) — Node.js server and APIs. See [backend/package.json](backend/package.json) for available scripts.
- [frontend](frontend/) — Vite + React app. See [frontend/package.json](frontend/package.json).
- `dockerfile` — top-level Dockerfile used to build the container image.

## Quick start (local development)

Prerequisites

- Node.js 18+ and npm or yarn
- Git
- (Optional) Docker for running containers locally

Start backend (PowerShell)

```powershell
cd backend
npm install
npm run dev
```

Start frontend (PowerShell)

```powershell
cd frontend
npm install
npm run dev
```

Open the app at the Vite dev server URL (commonly `http://localhost:5173`). The frontend connects to the backend using the address configured in source files (`frontend/src`).

## Docker

Build a local Docker image using the repo-level `dockerfile`:

```powershell
docker build -t docker-realtime-code-editor:local -f dockerfile .
docker run --rm -p 3000:3000 docker-realtime-code-editor:local
```

For multi-architecture builds (useful on Apple Silicon or CI) and pushing to ECR, use Docker Buildx:

```powershell
docker buildx create --use
docker buildx build --platform linux/arm64,linux/amd64 -t <ECR_REPO_URI>:latest --push -f dockerfile .
```

Replace `<ECR_REPO_URI>` with your ECR repository URI.

## AWS: ECR & ECS deployment (high-level)

The typical deploy flow:

1. Build the Docker image (locally or in CI) and push to Amazon ECR.
2. Create an ECS Task Definition that references the pushed ECR image and maps container port (for example: 3000).
3. Create an ECS Service using that task definition and place it behind an Application Load Balancer.
4. Configure IAM roles: `task execution role` (to pull images and write logs) and `task role` (runtime permissions for the app).
5. Configure Security Groups, VPC, and subnets for the service.

Quick AWS CLI snippets

Login to ECR

```powershell
aws configure
aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <aws_account_id>.dkr.ecr.<region>.amazonaws.com
```

Create repo and push image

```powershell
aws ecr create-repository --repository-name docker-realtime-code-editor || Write-Host "repo exists"
docker tag docker-realtime-code-editor:local <aws_account_id>.dkr.ecr.<region>.amazonaws.com/docker-realtime-code-editor:latest
docker push <aws_account_id>.dkr.ecr.<region>.amazonaws.com/docker-realtime-code-editor:latest
```

Deploy on ECS

- Create a Task Definition JSON referencing the ECR image and mapping port `3000`.
- Register the task definition and create or update an ECS Service.
- Attach the ECS Service to an ALB target group and listener.

Notes

- The included project diagram (design notes) suggests building an `arm64` image locally and storing it in ECR. Ensure the runtime ECS instances or Fargate platform support the image architecture, or push a multi-arch manifest (both `arm64` and `amd64`) so ECS can pick the right variant.
- Use CloudWatch for logs and monitor the service health via the ALB.

## Environment variables

Configure environment variables (PORT, NODE_ENV, DB credentials, secrets) via ECS Task Definition or AWS Secrets Manager.

## CI/CD recommendations

- Use GitHub Actions or AWS CodeBuild to build and push multi-arch images to ECR.
- Use AWS CLI, AWS CDK, or Terraform to automate task definition updates and ECS deployments.

## Tests

- Run backend tests with `npm test` (if present) inside `backend/`.
- Run frontend tests with `npm test` (if present) inside `frontend/`.

## Contributing

Please open issues or PRs for bugs and feature requests.

## License

Add a `LICENSE` file to declare the project license (for example, MIT).
