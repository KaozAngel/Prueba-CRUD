#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8080/api}"

echo "Listing orders"
curl -s "$BASE_URL/orders?page=0&size=5"
echo

echo "Creating order"
CREATED=$(curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -d '{
    "instrumentSet": "Set neurocirugia fina",
    "hospitalArea": "Neurocirugia",
    "responsibleTechnician": "Paola Vera",
    "method": "Plasma peroxido",
    "status": "RECEIVED",
    "priority": 5,
    "receivedAt": "2026-04-26T10:00:00",
    "dueAt": "2026-04-26T16:00:00",
    "observations": "Requiere doble control de empaque."
  }')
echo "$CREATED"

ID=$(printf '%s' "$CREATED" | sed -n 's/.*"id":\([0-9][0-9]*\).*/\1/p')

echo
echo "Updating order $ID"
curl -s -X PUT "$BASE_URL/orders/$ID" \
  -H "Content-Type: application/json" \
  -d '{
    "instrumentSet": "Set neurocirugia fina",
    "hospitalArea": "Neurocirugia",
    "responsibleTechnician": "Paola Vera",
    "method": "Plasma peroxido",
    "status": "QUALITY_CHECK",
    "priority": 5,
    "receivedAt": "2026-04-26T10:00:00",
    "dueAt": "2026-04-26T16:00:00",
    "observations": "Indicador quimico conforme."
  }'
echo

echo "Deleting order $ID"
curl -s -X DELETE "$BASE_URL/orders/$ID" -w "HTTP %{http_code}\n"
