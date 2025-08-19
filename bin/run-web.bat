@echo off
echo.
echo [��Ϣ] ʹ�� Vue CLI �������� Web ���̡�
echo.

%~d0
cd %~dp0

cd ..
REM ===== 开发环境变量（后端映射与端口） =====
set VUE_APP_BASE_API=/dev-api
set VUE_APP_CONTEXT_PATH=/
set AUTH_TARGET=http://localhost:9200
set SYSTEM_TARGET=http://localhost:9201
set CODE_TARGET=http://localhost:9202
set SCHEDULE_TARGET=http://localhost:9203
set RESOURCE_TARGET=http://localhost:9300
set MONITOR_TARGET=http://localhost:9100
set JOB_TARGET=http://localhost:9900
set GATEWAY_TARGET=http://localhost:8080
set port=81

npm run dev

pause