# 🏛️ System Architecture

## 📋 Executive Summary

Este es un monorepo modular y escalable para el proyecto Tesa, diseñado para ser desplegado de manera sencilla en **AWS Amplify**.

## 🛠️ Tech Stack

- **Gestor de Monorepo:** `pnpm` Workspaces + `Turborepo` (para orquestación y cache de builds)
- **Frontend & Backend (API):** Next.js (React + App Router / Route Handlers)
- **Lenguaje:** TypeScript (Tipado estricto compartido)
- **Base de Datos & ORM:** Prisma ORM (conector configurable, ej: PostgreSQL)
- **Linter & Formatter:** ESLint + Prettier (configuraciones compartidas en el monorepo)

## 🧩 Component Map

El proyecto está dividido en dos directorios principales dentro del workspace:

### 📱 Applications (`apps/`)

- `apps/web/`: Aplicación principal de Next.js. Contiene el frontend en React y las API Routes/Route Handlers para el backend, interactuando con `@tesa/db`.

### 📦 Shared Packages (`packages/`)

- `packages/db/`: Lógica de acceso a datos. Contiene el esquema de Prisma y exporta el cliente de base de datos instanciado para ser consumido por las aplicaciones.
- `packages/ui/`: Biblioteca de componentes visuales compartidos (React).
- `packages/tsconfig/`: Configuraciones base de TypeScript compartidas (Base, Next.js, React Library).
- `packages/eslint-config/`: Configuraciones de ESLint compartidas para mantener consistencia de código.

## 📏 Engineering Principles

- **Monorepo Cohesivo:** Los paquetes compartidos se importan a través de `workspace:*` de pnpm, permitiendo cambios instantáneos sin publicar paquetes.
- **Type Safety:** TypeScript estricto en todo el monorepo heredando de configs base compartidas.
- **Single Deploy Target:** Al consolidar el backend en Next.js, AWS Amplify puede compilar y desplegar toda la infraestructura en un solo paso serverless.
