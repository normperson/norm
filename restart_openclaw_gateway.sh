#!/bin/bash
# restart_openclaw_gateway.sh - Restart the Openclaw Gateway service

set -euo pipefail

SERVICE_NAME="openclaw-gateway"
MAX_WAIT=30
LOG_FILE="/var/log/openclaw-gateway/restart.log"

log() {
    local msg="[$(date '+%Y-%m-%d %H:%M:%S')] $*"
    echo "$msg"
    if [[ -w "$(dirname "$LOG_FILE")" ]]; then
        echo "$msg" >> "$LOG_FILE"
    fi
}

check_service_status() {
    systemctl is-active --quiet "$SERVICE_NAME"
}

wait_for_service() {
    local action="$1"
    local expected_state="$2"
    local count=0

    while [[ $count -lt $MAX_WAIT ]]; do
        if [[ "$expected_state" == "active" ]] && check_service_status; then
            return 0
        elif [[ "$expected_state" == "inactive" ]] && ! check_service_status; then
            return 0
        fi
        sleep 1
        ((count++))
    done

    log "ERROR: Timed out waiting for service to become $expected_state after $action"
    return 1
}

main() {
    log "Starting restart of $SERVICE_NAME..."

    if ! systemctl list-units --type=service | grep -q "$SERVICE_NAME"; then
        log "ERROR: Service $SERVICE_NAME not found"
        exit 1
    fi

    log "Stopping $SERVICE_NAME..."
    systemctl stop "$SERVICE_NAME"
    wait_for_service "stop" "inactive"
    log "$SERVICE_NAME stopped"

    log "Starting $SERVICE_NAME..."
    systemctl start "$SERVICE_NAME"
    wait_for_service "start" "active"
    log "$SERVICE_NAME started successfully"

    log "Restart of $SERVICE_NAME complete"
    systemctl status "$SERVICE_NAME" --no-pager
}

main "$@"
