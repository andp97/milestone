#!/bin/bash
# Build and run the Milestone TUI
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "Building milestone TUI..."
cargo build --release

echo "Starting milestone TUI..."
exec ./target/release/milestone "$@"
