module.exports = {
  apps: [
    // ── Backend (Bun runtime) ──────────────────────────────────────────────
    {
      name: 'researo-backend',
      script: 'src/server.ts',
      cwd: './backend',
      interpreter: 'C:\\Users\\itsis\\.bun\\bin\\bun.exe',
      interpreter_args: 'run',
      watch: false,
      env: {
        NODE_ENV: 'production',
      },
      // Auto-restart on crash, up to 10 times within 30s
      max_restarts: 10,
      min_uptime: '10s',
      restart_delay: 2000,
      // Logging
      out_file: './logs/backend-out.log',
      error_file: './logs/backend-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },

    // ── Frontend (Vite preview — production build) ─────────────────────────
    {
      name: 'researo-frontend',
      script: 'node_modules/vite/bin/vite.js',
      args: 'preview --port 3001 --host',
      cwd: './frontend2',
      interpreter: 'node',
      watch: false,
      env: {
        NODE_ENV: 'production',
      },
      max_restarts: 10,
      min_uptime: '10s',
      restart_delay: 2000,
      out_file: './logs/frontend-out.log',
      error_file: './logs/frontend-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },
  ],
};
