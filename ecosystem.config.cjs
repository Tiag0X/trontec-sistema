module.exports = {
  apps: [
    {
      name: 'trontec-api',
      script: 'server/index.ts',
      interpreter: 'node',
      interpreter_args: '--import tsx',
      node_args: '--env-file=.env',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3030,
      },
      // Graceful shutdown settings
      kill_timeout: 10000, // Wait 10s for browser and DB to close
      wait_ready: true,
      listen_timeout: 60000,
      
      // Auto-restart settings
      max_memory_restart: '1G',
      restart_delay: 3000, // Wait 3s before restart to release port
      
      // Logging
      error_file: 'logs/err.log',
      out_file: 'logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },
    {
      name: 'trontec-backup',
      script: 'vps_backup.mjs',
      interpreter: 'node',
      // Run every day at 03:00 AM (America/Sao_Paulo timezone or Server Time)
      cron_restart: '0 3 * * *',
      autorestart: false, // Don't run immediately or loop. Only when cron hits.
      exec_mode: 'fork',
      instances: 1,
      error_file: 'logs/backup-err.log',
      out_file: 'logs/backup-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    }
  ],
};
