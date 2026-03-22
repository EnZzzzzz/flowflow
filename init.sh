#!/usr/bin/env bash
# FlowBuilder Frontend — 环境初始化脚本
# 用法: ./init.sh [--clean]
set -e

CLEAN=false
for arg in "$@"; do
  [[ "$arg" == "--clean" ]] && CLEAN=true
done

echo "=============================="
echo " FlowBuilder 前端环境检查"
echo "=============================="

# ── 1. 环境检查 ─────────────────────────────────────────────
echo ""
echo "[ 1/4 ] 检查运行时版本..."

# Node.js >= 18
NODE_VER=$(node -v 2>/dev/null | sed 's/v//')
NODE_MAJOR=$(echo "$NODE_VER" | cut -d. -f1)
if [[ -z "$NODE_VER" ]]; then
  echo "  ✗ Node.js 未安装，请安装 Node.js >= 18"
  exit 1
elif [[ "$NODE_MAJOR" -lt 18 ]]; then
  echo "  ✗ Node.js 版本 $NODE_VER 过低，需要 >= 18"
  exit 1
else
  echo "  ✓ Node.js $NODE_VER"
fi

# npm >= 9
NPM_VER=$(npm -v 2>/dev/null)
NPM_MAJOR=$(echo "$NPM_VER" | cut -d. -f1)
if [[ -z "$NPM_VER" ]]; then
  echo "  ✗ npm 未安装"
  exit 1
elif [[ "$NPM_MAJOR" -lt 9 ]]; then
  echo "  ⚠ npm 版本 $NPM_VER 较旧，建议升级到 >= 9"
else
  echo "  ✓ npm $NPM_VER"
fi

# ── 2. 清理（如果 --clean）─────────────────────────────────
if [[ "$CLEAN" == true ]]; then
  echo ""
  echo "[ --clean ] 清理依赖缓存..."
  rm -rf frontend/node_modules
  echo "  ✓ node_modules 已清除"
fi

# ── 3. 安装依赖 ──────────────────────────────────────────────
echo ""
echo "[ 2/4 ] 安装依赖..."
cd frontend
if [[ ! -d node_modules ]]; then
  npm install
  echo "  ✓ 依赖安装完成"
else
  echo "  ✓ node_modules 已存在（跳过，使用 --clean 强制重装）"
fi

# ── 4. 健康检查 ──────────────────────────────────────────────
echo ""
echo "[ 3/4 ] 类型检查..."
if npx tsc --noEmit 2>&1; then
  echo "  ✓ TypeScript 类型检查通过"
else
  echo "  ✗ TypeScript 类型检查失败，请修复后重试"
  exit 1
fi

# ── 5. 启动开发服务器 ─────────────────────────────────────────
echo ""
echo "[ 4/4 ] 启动开发服务器..."
PORT=5173
if lsof -i :$PORT -t >/dev/null 2>&1; then
  echo "  ✓ 端口 $PORT 已被占用，服务器可能已在运行，跳过启动"
  echo "    访问: http://localhost:$PORT"
else
  echo "  启动中... http://localhost:$PORT"
  npm run dev
fi
