#!/usr/bin/env bash
set -euo pipefail

# Root of the repo
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

command_exists() {
  command -v "$1" >/dev/null 2>&1
}

usage() {
  cat <<EOF
Usage: ./scripts/run-workflow.sh <command>

Commands:
  install   Install dependencies for clients and server
  build     Build clients and server
  dev       Run clients and server in development mode

Examples:
  ./scripts/run-workflow.sh install
  ./scripts/run-workflow.sh build
  ./scripts/run-workflow.sh dev
EOF
}

ensure_pnpm() {
  if ! command_exists pnpm; then
    echo "Error: pnpm is not installed. See https://pnpm.io/installation" >&2
    exit 1
  fi
}

install_all() {
  ensure_pnpm
  echo "Installing clients dependencies..."
  pnpm -C clients install
  echo "Installing server dependencies..."
  pnpm -C server install
  echo "Install completed."
}

build_all() {
  ensure_pnpm
  echo "Building clients..."
  pnpm -C clients build
  echo "Building server..."
  pnpm -C server build
  echo "Build completed."
}

dev_all() {
  ensure_pnpm
  echo "Starting server (watch)..."
  pnpm -C server start:dev &
  SERVER_PID=$!

  echo "Starting clients (vite dev)..."
  pnpm -C clients dev &
  CLIENT_PID=$!

  cleanup() {
    echo "\nShutting down dev processes..."
    kill ${SERVER_PID} ${CLIENT_PID} 2>/dev/null || true
    wait ${SERVER_PID} ${CLIENT_PID} 2>/dev/null || true
  }
  trap cleanup INT TERM EXIT

  echo "Dev servers running. Server: http://localhost:3009  |  Client: http://localhost:5173"
  echo "Press Ctrl+C to stop."
  wait
}

cmd="${1:-help}"
case "$cmd" in
  install)
    install_all
    ;;
  build)
    build_all
    ;;
  dev)
    dev_all
    ;;
  help|--help|-h)
    usage
    ;;
  *)
    echo "Unknown command: $cmd" >&2
    usage
    exit 1
    ;;
esac


